import { AggregatedItemStat } from "../types/AggregatedItemStats";
import { StatBreakdown } from "../types/StatBreakdown";

import {
    calculatePercentPointStatBreakdown,
    getPercentModifier
} from "./statModifiers";

import {
    getBaseCriticalStrikeDamage,
    maximumCriticalStrikeChance,
    minimumCriticalStrikeChance
} from "./criticalStrikeRules";

// Apply critical strike chance limits
export function applyCriticalStrikeChanceCap(
    criticalStrikeChance: number
): number {

    if (!Number.isFinite(criticalStrikeChance)) {
        throw new Error(
            "Invalid critical strike chance."
        );
    }

    return Math.max(
        minimumCriticalStrikeChance,
        Math.min(
            maximumCriticalStrikeChance,
            criticalStrikeChance
        )
    );
}

// Calculate critical strike chance
export function calculateCriticalStrikeChance(
    baseCriticalStrikeChance: number,
    itemStats: AggregatedItemStat[]
): StatBreakdown {

    const breakdown =
        calculatePercentPointStatBreakdown(
            baseCriticalStrikeChance,
            getPercentModifier(itemStats, 8)
        );

    const totalValue =
        applyCriticalStrikeChanceCap(
            breakdown.totalValue
        );

    return {
        baseValue: breakdown.baseValue,
        bonusValue: totalValue - breakdown.baseValue,
        totalValue: totalValue
    };
}

// Calculate uncapped critical strike chance
export function calculateUncappedCriticalStrikeChance(
    baseCriticalStrikeChance: number,
    itemStats: AggregatedItemStat[]
): number {

    return calculatePercentPointStatBreakdown(
        baseCriticalStrikeChance,
        getPercentModifier(itemStats, 8)
    ).totalValue;
}

// Calculate critical strike damage
export function calculateCriticalStrikeDamage(
    itemStats: AggregatedItemStat[]
): StatBreakdown {

    return calculatePercentPointStatBreakdown(
        getBaseCriticalStrikeDamage(),
        getPercentModifier(itemStats, 19)
    );
}