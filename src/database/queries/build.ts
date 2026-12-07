import { SQLiteDatabase } from "expo-sqlite";
import { BuildDetails } from "../../types/BuildDetails";
import { BuildItemRecord } from "../../types/BuildItemRecord";
import { BuildRecord } from "../../types/BuildRecord";
import { CreateBuildInput } from "../../types/CreateBuildInput";
import { EquippedItem } from "../../types/EquippedItem";
import { ItemRecord } from "../../types/ItemRecord";
import { UpdateBuildInput } from "../../types/UpdateBuildInput";
import { executeDatabaseOperation } from "../databaseQueue";
import { getChampionByID } from "./champion";
import { getItemByID } from "./item";
import { getStatsByItemIDs } from "./itemStat";

// Validate build input
export async function validateBuild(
    db: SQLiteDatabase,
    build: CreateBuildInput,
    existingItems: BuildItemRecord[] = []
): Promise<void> {
    if (build.buildName.trim().length === 0) {
        throw new Error("Build name cannot be empty.");
    }

    if (!Number.isInteger(build.championLevel) ||
        build.championLevel < 1 ||
        build.championLevel > 18) {
        throw new Error(
            "Champion level must be an integer between 1 and 18."
        );
    }

    const champion = await getChampionByID(db, build.championID);

    if (!champion) {
        throw new Error("Champion does not exist.");
    }

    if (build.items.length > 6) {
        throw new Error("A build cannot contain more than six items.");
    }

    const usedSlots = new Set<number>();
    const existingItemCounts = new Map<number, number>();
    const updatedItemCounts = new Map<number, number>();

    // Count previously equipped items
    for (const existingItem of existingItems) {
        const count = existingItemCounts.get(existingItem.ItemID) ?? 0;

        existingItemCounts.set(existingItem.ItemID, count + 1);
    }

    for (const buildItem of build.items) {
        if (!Number.isInteger(buildItem.itemSlot) ||
            buildItem.itemSlot < 1 ||
            buildItem.itemSlot > 6) {
            throw new Error(
                "Item slot must be an integer between 1 and 6."
            );
        }

        if (usedSlots.has(buildItem.itemSlot)) {
            throw new Error(
                `Duplicate item slot: ${buildItem.itemSlot}.`
            );
        }

        usedSlots.add(buildItem.itemSlot);

        const item = await getItemByID(db, buildItem.itemID);

        if (!item) {
            throw new Error(
                `Item ${buildItem.itemID} does not exist.`
            );
        }

        // Count updated equipped items
        const updatedCount =
            (updatedItemCounts.get(buildItem.itemID) ?? 0) + 1;

        updatedItemCounts.set(buildItem.itemID, updatedCount);

        // Validate unavailable item quantities
        if (item.IsActive !== 1 ||
            item.IsSelectable !== 1 ||
            item.SummonersRift !== 1) {

            const existingCount =
                existingItemCounts.get(buildItem.itemID) ?? 0;

            if (updatedCount > existingCount) {
                throw new Error(`${item.ItemName} is not available.`);
            }
        }
    }
}

// Create a new build
export async function createBuild(
    db: SQLiteDatabase,
    build: CreateBuildInput
): Promise<number> {
    return executeDatabaseOperation(async () => {
        let buildID = 0;

        await db.withTransactionAsync(async () => {
            await validateBuild(db, build);

            const result = await db.runAsync(
                `INSERT INTO Build (
                    BuildName,
                    ChampionID,
                    ChampionLevel,
                    BuildDescription,
                    Lane
                )
                VALUES (?, ?, ?, ?, ?);`,
                [
                    build.buildName.trim(),
                    build.championID,
                    build.championLevel,
                    build.buildDescription ?? null,
                    build.lane ?? null
                ]
            );

            buildID = result.lastInsertRowId;

            for (const buildItem of build.items) {
                await db.runAsync(
                    `INSERT INTO BuildItem (
                        BuildID, ItemSlot, ItemID
                    )
                    VALUES (?, ?, ?);`,
                    [
                        buildID,
                        buildItem.itemSlot,
                        buildItem.itemID
                    ]
                );
            }
        });

        return buildID;
    });
}

// Update an existing build and its equipped items
export async function updateBuild(
    db: SQLiteDatabase,
    build: UpdateBuildInput
): Promise<void> {
    return executeDatabaseOperation(async () => {
        await db.withTransactionAsync(async () => {
            // Verify that the build exists
            const existingBuild = await getBuildByID(
                db, build.buildID
            );

            if (!existingBuild) {
                throw new Error(
                    `Build ${build.buildID} does not exist.`
                );
            }

            // Retrieve existing items and validate the updated build
            const existingItems = await getBuildItems(
                db, build.buildID
            );

            await validateBuild(db, build, existingItems);

            // Update build information
            await db.runAsync(
                `UPDATE Build
                SET BuildName = ?,
                    ChampionID = ?,
                    ChampionLevel = ?,
                    BuildDescription = ?,
                    Lane = ?,
                    DateModified = CURRENT_TIMESTAMP
                WHERE BuildID = ?;`,
                [
                    build.buildName.trim(),
                    build.championID,
                    build.championLevel,
                    build.buildDescription ?? null,
                    build.lane ?? null,
                    build.buildID
                ]
            );

            // Remove existing equipped items
            await db.runAsync(
                "DELETE FROM BuildItem WHERE BuildID = ?;",
                [build.buildID]
            );

            // Insert updated equipped items
            for (const buildItem of build.items) {
                await db.runAsync(
                    `INSERT INTO BuildItem (
                        BuildID, ItemSlot, ItemID
                    )
                    VALUES (?, ?, ?);`,
                    [
                        build.buildID,
                        buildItem.itemSlot,
                        buildItem.itemID
                    ]
                );
            }
        });
    });
}

// Delete an existing build
export async function deleteBuild(
    db: SQLiteDatabase,
    buildID: number
): Promise<void> {
    return executeDatabaseOperation(async () => {
        const result = await db.runAsync(
            "DELETE FROM Build WHERE BuildID = ?;",
            [buildID]
        );

        if (result.changes === 0) {
            throw new Error(
                `Build ${buildID} does not exist.`
            );
        }
    });
}

// Retrieve all saved builds
export async function getAllBuilds(
    db: SQLiteDatabase
): Promise<BuildRecord[]> {
    return await db.getAllAsync<BuildRecord>(
        `SELECT * FROM Build
        ORDER BY DateModified DESC, BuildID DESC;`
    );
}

// Retrieve a build by its ID
export async function getBuildByID(
    db: SQLiteDatabase,
    buildID: number
): Promise<BuildRecord | null> {
    return await db.getFirstAsync<BuildRecord>(
        "SELECT * FROM Build WHERE BuildID = ?;",
        [buildID]
    );
}

// Retrieve equipped items for a build
export async function getBuildItems(
    db: SQLiteDatabase,
    buildID: number
): Promise<BuildItemRecord[]> {
    return await db.getAllAsync<BuildItemRecord>(
        `SELECT * FROM BuildItem
        WHERE BuildID = ?
        ORDER BY ItemSlot;`,
        [buildID]
    );
}

// Retrieve the total number of saved builds
export async function getBuildCount(
    db: SQLiteDatabase
): Promise<number> {
    const result = await db.getFirstAsync<{ Count: number }>(
        "SELECT COUNT(*) AS Count FROM Build;"
    );

    return result?.Count ?? 0;
}

// Search saved builds by name
export async function searchBuilds(
    db: SQLiteDatabase,
    searchTerm: string
): Promise<BuildRecord[]> {
    return await db.getAllAsync<BuildRecord>(
        `SELECT * FROM Build
        WHERE BuildName LIKE ?
        ORDER BY DateModified DESC, BuildID DESC;`,
        [`%${searchTerm}%`]
    );
}

// Retrieve equipped items and their associated stats
export async function getEquippedItems(
    db: SQLiteDatabase,
    buildID: number
): Promise<EquippedItem[]> {
    // Retrieve equipped item records and slots
    const buildItems = await db.getAllAsync<
        ItemRecord & { ItemSlot: number }
    >(
        `SELECT Item.*, BuildItem.ItemSlot
        FROM BuildItem
        INNER JOIN Item ON BuildItem.ItemID = Item.ItemID
        WHERE BuildItem.BuildID = ?
        ORDER BY BuildItem.ItemSlot;`,
        [buildID]
    );

    // Retrieve stats for all equipped items
    const itemIDs = buildItems.map(item => item.ItemID);
    const itemStats = await getStatsByItemIDs(db, itemIDs);

    // Combine equipped items with their stats
    const equippedItems: EquippedItem[] = [];

    for (const buildItem of buildItems) {
        const { ItemSlot, ...item } = buildItem;

        equippedItems.push({
            itemSlot: ItemSlot,
            item: item,
            stats: itemStats.filter(
                stat => stat.ItemID === item.ItemID
            )
        });
    }

    return equippedItems;
}

// Retrieve complete saved build information
export async function getBuildDetails(
    db: SQLiteDatabase,
    buildID: number
): Promise<BuildDetails | null> {
    const build = await getBuildByID(db, buildID);

    if (!build) {
        return null;
    }

    // Retrieve champion information
    const champion = await getChampionByID(db, build.ChampionID);

    if (!champion) {
        throw new Error(`Champion ${build.ChampionID} does not exist.`);
    }

    // Retrieve equipped items
    const items = await getEquippedItems(db, buildID);

    return {
        build: build,
        champion: champion,
        items: items
    };
}