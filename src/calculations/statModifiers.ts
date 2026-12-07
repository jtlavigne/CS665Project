import { AggregatedItemStat } from "../types/AggregatedItemStats";
import { StatBreakdown } from "../types/StatBreakdown";

// Validate numerical stat values
function validateStatValue(value: number): number {

    if (!Number.isFinite(value)) {
        throw new Error("Invalid numerical stat value.");
    }

    return value;
}

// Retrieve a specific stat modifier
export function getStatModifier(
    stats: AggregatedItemStat[],
    statID: number,
    modifierType: string
): number {

    const stat = stats.find(
        stat =>
            stat.statID === statID &&
            stat.modifierType === modifierType
    );

    if (stat) {
        return validateStatValue(stat.statValue);
    }

    return modifierType === "Multiplier" ? 1 : 0;
}

// Retrieve a flat stat modifier
export function getFlatModifier(
    stats: AggregatedItemStat[],
    statID: number
): number {

    return getStatModifier(stats, statID, "Flat");
}

// Retrieve a percentage stat modifier
export function getPercentModifier(
    stats: AggregatedItemStat[],
    statID: number
): number {

    return getStatModifier(stats, statID, "Percent");
}

// Retrieve a multiplier stat modifier
export function getMultiplierModifier(
    stats: AggregatedItemStat[],
    statID: number
): number {

    return getStatModifier(stats, statID, "Multiplier");
}

export function applyFlatModifier(
    baseValue: number,
    flatModifier: number
): number {

    validateStatValue(baseValue);
    validateStatValue(flatModifier);

    return validateStatValue(baseValue + flatModifier);
}

export function calculatePercentBonus(
    baseValue: number,
    percentModifier: number
): number {

    validateStatValue(baseValue);
    validateStatValue(percentModifier);

    return validateStatValue(
        baseValue * (percentModifier / 100)
    );
}

export function applyPercentModifier(
    baseValue: number,
    percentModifier: number
): number {

    return applyFlatModifier(
        baseValue,
        calculatePercentBonus(baseValue, percentModifier)
    );
}

export function applyPercentPoints(
    basePercent: number,
    percentModifier: number
): number {

    return applyFlatModifier(basePercent, percentModifier);
}

export function applyMultiplierModifier(
    baseValue: number,
    multiplier: number
): number {

    validateStatValue(baseValue);
    validateStatValue(multiplier);

    return validateStatValue(baseValue * multiplier);
}

export function calculateStatBreakdown(
    baseValue: number,
    totalValue: number
): StatBreakdown {

    validateStatValue(baseValue);
    validateStatValue(totalValue);

    return {
        baseValue: baseValue,
        bonusValue: validateStatValue(totalValue - baseValue),
        totalValue: totalValue
    };
}

// Calculate a stat breakdown with a flat modifier
export function calculateFlatStatBreakdown(
    baseValue: number,
    flatModifier: number
): StatBreakdown {

    const totalValue = applyFlatModifier(
        baseValue,
        flatModifier
    );

    return calculateStatBreakdown(baseValue, totalValue);
}

// Calculate a stat breakdown with base percentage scaling
export function calculateBasePercentStatBreakdown(
    baseValue: number,
    flatModifier: number,
    percentModifier: number
): StatBreakdown {

    const percentBonus = calculatePercentBonus(
        baseValue,
        percentModifier
    );

    const totalValue = applyFlatModifier(
        baseValue,
        flatModifier + percentBonus
    );

    return calculateStatBreakdown(baseValue, totalValue);
}

// Calculate a stat breakdown with percentage point modifiers
export function calculatePercentPointStatBreakdown(
    basePercent: number,
    percentModifier: number
): StatBreakdown {

    const totalValue = applyPercentPoints(
        basePercent,
        percentModifier
    );

    return calculateStatBreakdown(basePercent, totalValue);
}