import { SQLiteDatabase } from "expo-sqlite";

import { CalculationDataStatus } from "../../types/CalculationDataStatus";

import { hasCompleteChampionSupplements } from "./championSupplement";
import { getDataVersion } from "./dataVersion";

import {
    getCommunityDragonVersion
} from "../../services/communityDragon/version";

// Verify stored calculation data
export async function getCalculationDataStatus(
    db: SQLiteDatabase
): Promise<CalculationDataStatus> {

    const dataDragonVersion = await getDataVersion(
        db,
        "DataDragon"
    );

    const communityDragonVersion = await getDataVersion(
        db,
        "CommunityDragon"
    );

    const championSupplementVersion = await getDataVersion(
        db,
        "ChampionSupplement"
    );

    const championSupplementParserVersion = await getDataVersion(
        db,
        "ChampionSupplementParser"
    );

    const completeSupplements =
        await hasCompleteChampionSupplements(db);

    const errors: string[] = [];

    // Validate Data Dragon version
    if (dataDragonVersion === null) {
        errors.push("Data Dragon version is missing.");
    }

    // Validate supplemental version
    if (championSupplementVersion === null) {
        errors.push("Champion supplement version is missing.");
    }
    else if (championSupplementVersion !== dataDragonVersion) {
        errors.push("Champion supplement version does not match Data Dragon.");
    }

    // Validate CommunityDragon version
    if (communityDragonVersion === null) {
        errors.push("CommunityDragon version is missing.");
    }
    else if (dataDragonVersion !== null) {

        try {
            const expectedVersion = getCommunityDragonVersion(
                dataDragonVersion
            );

            if (communityDragonVersion !== expectedVersion) {
                errors.push("CommunityDragon version does not match Data Dragon.");
            }
        }
        catch {
            errors.push("Stored Data Dragon version is invalid.");
        }
    }

    // Validate supplemental parser
    if (
        championSupplementParserVersion === null ||
        championSupplementParserVersion.trim() === ""
    ) {
        errors.push("Champion supplement parser version is missing.");
    }

    // Validate supplemental champion statistics
    if (!completeSupplements) {
        errors.push("Champion supplemental statistics are incomplete.");
    }

    return {
        isReady: errors.length === 0,
        dataDragonVersion: dataDragonVersion,
        communityDragonVersion: communityDragonVersion,
        championSupplementVersion: championSupplementVersion,
        championSupplementParserVersion: championSupplementParserVersion,
        completeSupplements: completeSupplements,
        errors: errors
    };
}