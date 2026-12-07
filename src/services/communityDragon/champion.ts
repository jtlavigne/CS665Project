import { Champion } from "../../types/Champion";
import { ChampionSupplement } from "../../types/ChampionSupplement";
import { CommunityDragonChampion } from "../../types/CommunityDragonChampion";
import { parseChampionStats } from "./parseChampionStats";
import { validateChampionSupplements } from "./validateChampionSupplements";

const communityDragonURL = "https://raw.communitydragon.org";
const requestTimeout = 15000;
const maxAttempts = 3;
const maxConcurrentDownloads = 5;

export async function getChampionSupplement(
    version: string,
    championID: number,
    championAssetID: string
): Promise<ChampionSupplement> {
    const championName = championAssetID.toLowerCase();

    const url = `${communityDragonURL}/${version}/game/data/characters/${championName}/${championName}.bin.json`;

    // Download champion data with retry handling
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            requestTimeout
        );

        try {
            const response = await fetch(url, {
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error(
                    `HTTP error: ${response.status}`
                );
            }

            const championData: CommunityDragonChampion =
                await response.json();

            return parseChampionStats(
                championID,
                championAssetID,
                championData
            );
        }
        catch (error) {
            if (attempt === maxAttempts) {
                throw new Error(
                    `Failed to retrieve ${championAssetID}: ${String(error)}`
                );
            }

            console.warn(
                `Attempt ${attempt} failed for ${championAssetID}:`,
                error
            );
        }
        finally {
            clearTimeout(timeout);
        }

        // Wait before retrying
        await new Promise<void>(
            resolve => setTimeout(resolve, 1000 * attempt)
        );
    }

    throw new Error(
        `Failed to retrieve ${championAssetID}.`
    );
}

export async function getChampionSupplements(
    version: string,
    champions: Champion[]
): Promise<ChampionSupplement[]> {
    const supplements: ChampionSupplement[] = [];

    // Download champions in batches
    for (
        let i = 0;
        i < champions.length;
        i += maxConcurrentDownloads
    ) {
        const batch = champions.slice(
            i, i + maxConcurrentDownloads
        );

        const results = await Promise.allSettled(
            batch.map(champion =>
                getChampionSupplement(
                    version,
                    Number(champion.key),
                    champion.id
                )
            )
        );

        // Validate batch results
        for (const result of results) {
            if (result.status === "rejected") {
                throw result.reason;
            }

            supplements.push(result.value);
        }
    }

    validateChampionSupplements(champions, supplements);

    return supplements;
}