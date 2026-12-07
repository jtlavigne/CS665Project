
import type { SQLiteDatabase } from "expo-sqlite";

import {
    getAvailableItemCount,
    getBuildCount,
    getCalculationDataStatus,
    getChampionCount,
    getDataVersion,
    getItemCount,
    getItemStatCount,
    getStatCount
} from "../../database/databaseQueries";

export interface SettingsInformation {
    dataDragonVersion: string | null;
    communityDragonVersion: string | null;
    itemStatParserVersion: string | null;
    championSupplementParserVersion: string | null;
    itemAvailabilityVersion: string | null;
    championCount: number;
    itemCount: number;
    availableItemCount: number;
    itemStatCount: number;
    statCount: number;
    buildCount: number;
    calculationsReady: boolean;
}

// Retrieve the current application information
export async function getSettingsInformation(
    db: SQLiteDatabase
): Promise<SettingsInformation> {

    const [
        dataDragonVersion,
        communityDragonVersion,
        itemStatParserVersion,
        championSupplementParserVersion,
        itemAvailabilityVersion,
        championCount,
        itemCount,
        availableItemCount,
        itemStatCount,
        statCount,
        buildCount,
        calculationStatus
    ] = await Promise.all([

        getDataVersion(db, "DataDragon"),

        getDataVersion(db, "CommunityDragon"),

        getDataVersion(db, "ItemStatParser"),

        getDataVersion(db, "ChampionSupplementParser"),

        getDataVersion(db, "ItemAvailability"),

        getChampionCount(db),

        getItemCount(db),

        getAvailableItemCount(db),

        getItemStatCount(db),

        getStatCount(db),

        getBuildCount(db),

        getCalculationDataStatus(db)

    ]);

    return {
        dataDragonVersion: dataDragonVersion,
        communityDragonVersion: communityDragonVersion,
        itemStatParserVersion: itemStatParserVersion,
        championSupplementParserVersion:
            championSupplementParserVersion,
        itemAvailabilityVersion: itemAvailabilityVersion,
        championCount: championCount,
        itemCount: itemCount,
        availableItemCount: availableItemCount,
        itemStatCount: itemStatCount,
        statCount: statCount,
        buildCount: buildCount,
        calculationsReady: calculationStatus.isReady
    };
}
