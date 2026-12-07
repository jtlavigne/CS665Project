import { SQLiteDatabase } from "expo-sqlite";

import { CalculatedBuildStats } from "../../types/CalculatedBuildStats";
import { CalculatedSavedBuild } from "../../types/CalculatedSaveBuild";
import { ChampionRecord } from "../../types/ChampionRecord";
import { EquippedItem } from "../../types/EquippedItem";

import {
    executeDatabaseOperation
} from "../../database/databaseQueue";

import {
    getCalculationDataStatus
} from "../../database/queries/calculationData";

import {
    getBuildDetails
} from "../../database/queries/build";

import {
    calculateBuildStats
} from "../../calculations/buildStats";

// Verify calculation data readiness
async function validateCalculationData(
    db: SQLiteDatabase
): Promise<void> {

    const status = await getCalculationDataStatus(db);

    if (!status.isReady) {
        throw new Error(
            `Calculation data is unavailable: ${status.errors.join(" ")}`
        );
    }
}

// Calculate an unsaved build
export function calculateUnsavedBuild(
    db: SQLiteDatabase,
    champion: ChampionRecord,
    championLevel: number,
    equippedItems: EquippedItem[]
): Promise<CalculatedBuildStats> {

    return executeDatabaseOperation(async () => {

        await validateCalculationData(db);

        return calculateBuildStats(
            champion,
            championLevel,
            equippedItems
        );
    });
}

// Calculate an existing saved build
export function calculateSavedBuild(
    db: SQLiteDatabase,
    buildID: number
): Promise<CalculatedSavedBuild> {

    return executeDatabaseOperation(async () => {

        if (!Number.isSafeInteger(buildID) || buildID < 1) {
            throw new Error("Invalid build ID.");
        }

        await validateCalculationData(db);

        const details = await getBuildDetails(
            db,
            buildID
        );

        if (!details) {
            throw new Error(`Build ${buildID} not found.`);
        }

        const calculatedStats = calculateBuildStats(
            details.champion,
            details.build.ChampionLevel,
            details.items
        );

        return {
            details: details,
            calculatedStats: calculatedStats
        };
    });
}