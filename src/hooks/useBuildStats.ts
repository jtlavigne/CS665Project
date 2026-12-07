import { useMemo } from "react";

import { BuildEditorState } from "../types/BuildEditorState";
import { CalculatedBuildStats } from "../types/CalculatedBuildStats";
import { CalculationDataStatus } from "../types/CalculationDataStatus";

import { calculateBuildStats } from "../calculations/buildStats";

interface BuildStatsResult {
    stats: CalculatedBuildStats | null;
    error: string | null;
}

export function useBuildStats(
    build: BuildEditorState,
    calculationStatus: CalculationDataStatus | null
): BuildStatsResult {

    const {
        champion,
        championLevel,
        items
    } = build;

    // Recalculate statistics when the build changes
    return useMemo(() => {
        if (champion === null) {
            return {
                stats: null,
                error: null
            };
        }

        if (calculationStatus === null) {
            return {
                stats: null,
                error: null
            };
        }

        if (!calculationStatus.isReady) {
            return {
                stats: null,
                error: calculationStatus.errors.join("\n") ||
                    "Calculation data unavailable."
            };
        }

        try {
            const stats = calculateBuildStats(
                champion,
                championLevel,
                items
            );

            return {
                stats: stats,
                error: null
            };
        }
        catch (error) {
            return {
                stats: null,
                error: String(error)
            };
        }
    }, [
        champion,
        championLevel,
        items,
        calculationStatus
    ]);
}