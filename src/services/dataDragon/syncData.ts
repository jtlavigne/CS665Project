import { SQLiteDatabase } from "expo-sqlite";
import { populateChampions } from "../../database/population/populateChampions";
import { populateChampionSupplements } from "../../database/population/populateChampionSupplements";
import { populateItems } from "../../database/population/populateItems";
import { populateItemStats } from "../../database/population/populateItemStats";
import { populateStats } from "../../database/population/populateStats";
import { updateItemEligibility } from "../../database/population/updateItemEligibility";
import { hasCompleteChampionSupplements } from "../../database/queries/championSupplement";
import { getDataVersion, setDataVersion } from "../../database/queries/dataVersion";
import { getChampionSupplements } from "../communityDragon/champion";
import { championSupplementParserVersion } from "../communityDragon/parseChampionStats";
import { getCommunityDragonVersion } from "../communityDragon/version";
import { getChampions } from "./champion";
import { itemStatParserVersion } from "./getItemStats";
import { getItems } from "./item";
import { getLatestVersion } from "./version";

const itemAvailabilityVersion = "1.1.1";

export async function syncData(
    db: SQLiteDatabase
): Promise<void> {
    // Retrieve stored data versions
    const storedVersion = await getDataVersion(
        db, "DataDragon"
    );

    const storedParserVersion = await getDataVersion(
        db, "ItemStatParser"
    );

    const storedAvailabilityVersion = await getDataVersion(
        db, "ItemAvailability"
    );

    const storedCommunityDragonVersion = await getDataVersion(
        db, "CommunityDragon"
    );

    const storedSupplementVersion = await getDataVersion(
        db, "ChampionSupplement"
    );

    const storedSupplementParserVersion = await getDataVersion(
        db, "ChampionSupplementParser"
    );

    const completeSupplements =
        await hasCompleteChampionSupplements(db);

    const storedSupplementsReady =
        storedVersion !== null &&
        storedSupplementVersion === storedVersion &&
        storedCommunityDragonVersion ===
            getCommunityDragonVersion(storedVersion) &&
        storedSupplementParserVersion !== null &&
        completeSupplements;

    // Update local item eligibility
    const availabilityUpdateRequired =
        storedAvailabilityVersion !== itemAvailabilityVersion;

    console.log(
        "Stored availability version:",
        storedAvailabilityVersion
    );

    console.log(
        "Current availability version:",
        itemAvailabilityVersion
    );

    if (storedVersion !== null && availabilityUpdateRequired) {
        await db.withTransactionAsync(async () => {
            await updateItemEligibility(db);

            await setDataVersion(
                db, "ItemAvailability", itemAvailabilityVersion
            );
        });
    }

    try {
        // Retrieve current patch versions
        const latestVersion = await getLatestVersion();

        const communityDragonVersion =
            getCommunityDragonVersion(latestVersion);

        console.log("Stored Data Dragon version:", storedVersion);
        console.log("Latest Data Dragon version:", latestVersion);

        console.log("Stored parser version:", storedParserVersion);
        console.log("Current parser version:", itemStatParserVersion);

        console.log(
            "Stored CommunityDragon version:",
            storedCommunityDragonVersion
        );

        console.log(
            "Current CommunityDragon version:",
            communityDragonVersion
        );

        console.log(
            "Stored supplement version:",
            storedSupplementVersion
        );

        console.log(
            "Stored supplement parser version:",
            storedSupplementParserVersion
        );

        console.log(
            "Current supplement parser version:",
            championSupplementParserVersion
        );

        console.log(
            "Complete stored supplements:",
            completeSupplements
        );

        // Determine required updates
        const dataUpdateRequired =
            storedVersion !== latestVersion;

        const parserUpdateRequired =
            storedParserVersion !== itemStatParserVersion;

        const supplementUpdateRequired =
            dataUpdateRequired ||
            storedCommunityDragonVersion !== communityDragonVersion ||
            storedSupplementVersion !== latestVersion ||
            storedSupplementParserVersion !== championSupplementParserVersion ||
            !completeSupplements;

        console.log("Data update required:", dataUpdateRequired);
        console.log("Item parser update required:", parserUpdateRequired);
        console.log("Supplement update required:", supplementUpdateRequired);

        if (
            !dataUpdateRequired &&
            !parserUpdateRequired &&
            !supplementUpdateRequired
        ) {
            console.log("All data is up to date.");
            return;
        }

        // Download required datasets
        const champions =
            dataUpdateRequired || supplementUpdateRequired
                ? await getChampions(latestVersion)
                : [];

        const items =
            dataUpdateRequired || parserUpdateRequired
                ? await getItems(latestVersion)
                : [];

        const summonersRiftItems = items.filter(
            ([id, item]) => item.maps["11"] === true
        );

        // Validate downloaded datasets
        if (
            (dataUpdateRequired || supplementUpdateRequired) &&
            champions.length === 0
        ) {
            throw new Error("Champion dataset is empty.");
        }

        if (
            (dataUpdateRequired || parserUpdateRequired) &&
            summonersRiftItems.length === 0
        ) {
            throw new Error("Summoner's Rift item dataset is empty.");
        }

        const supplements = supplementUpdateRequired
            ? await getChampionSupplements(
                communityDragonVersion,
                champions
            )
            : [];

        // Capture database state before synchronization
        const originalChampions = await db.getAllAsync(`
            SELECT * FROM Champion
            ORDER BY ChampionID;
        `);

        const originalVersions = await db.getAllAsync(`
            SELECT * FROM DataVersion
            ORDER BY DataType;
        `);

        // Populate required datasets atomically
        await db.withTransactionAsync(async () => {
            if (dataUpdateRequired) {
                await populateChampions(db, champions);
            }

            if (supplementUpdateRequired) {
                await populateChampionSupplements(db, supplements);

                if (!await hasCompleteChampionSupplements(db)) {
                    throw new Error(
                        "Stored champion supplements are incomplete."
                    );
                }

                await setDataVersion(
                    db, "CommunityDragon", communityDragonVersion
                );

                await setDataVersion(
                    db, "ChampionSupplement", latestVersion
                );

                await setDataVersion(
                    db,
                    "ChampionSupplementParser",
                    championSupplementParserVersion
                );
            }

            if (dataUpdateRequired || parserUpdateRequired) {
                await populateStats(db);
            }

            if (dataUpdateRequired) {
                await populateItems(db, summonersRiftItems);

                await setDataVersion(
                    db, "ItemAvailability", itemAvailabilityVersion
                );
            }

            if (dataUpdateRequired || parserUpdateRequired) {
                await populateItemStats(db, summonersRiftItems);

                await setDataVersion(
                    db, "ItemStatParser", itemStatParserVersion
                );
            }

            if (dataUpdateRequired) {
                await setDataVersion(
                    db, "DataDragon", latestVersion
                );
            }
        });

        console.log("Data synchronization completed.");
    }
    catch (error) {
        console.error("Data synchronization failed:", error);

        if (storedVersion !== null) {
            console.log("Using stored Data Dragon version:", storedVersion);

            if (storedSupplementsReady) {
                console.log("Using previous complete champion supplements.");
            }
            else {
                console.warn("Stored champion supplements are unavailable or unverified.");
            }

            return;
        }

        throw error;
    }
}