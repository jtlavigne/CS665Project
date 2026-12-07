import { AggregatedItemStat } from "../types/AggregatedItemStats";
import { CalculatedAttackSpeed } from "../types/CalculatedAttackSpeed";
import { CalculatedChampionStats } from "../types/CalculatedChampionStats";
import { minimumAttackSpeed } from "./attackSpeedRules";
import { getPercentModifier } from "./statModifiers";

// Validate attack speed values
function validateAttackSpeedValue(value: number): number {

    if (!Number.isFinite(value)) {
        throw new Error("Invalid attack speed value.");
    }

    return value;
}

// Retrieve bonus attack speed from equipped items
export function getItemBonusAttackSpeed(
    itemStats: AggregatedItemStat[]
): number {

    return getPercentModifier(itemStats, 7);
}

// Calculate total bonus attack speed
export function calculateTotalBonusAttackSpeed(
    championStats: CalculatedChampionStats,
    itemStats: AggregatedItemStat[]
): number {

    const levelBonusAttackSpeed =
        championStats.bonusAttackSpeed;

    const itemBonusAttackSpeed =
        getItemBonusAttackSpeed(itemStats);

    validateAttackSpeedValue(levelBonusAttackSpeed);
    validateAttackSpeedValue(itemBonusAttackSpeed);

    return validateAttackSpeedValue(
        levelBonusAttackSpeed + itemBonusAttackSpeed
    );
}

// Calculate attack speed before applying the cap
export function calculateUncappedAttackSpeed(
    baseAttackSpeed: number,
    attackSpeedRatio: number,
    totalBonusAttackSpeed: number
): number {

    validateAttackSpeedValue(baseAttackSpeed);
    validateAttackSpeedValue(attackSpeedRatio);
    validateAttackSpeedValue(totalBonusAttackSpeed);

    if (baseAttackSpeed <= 0) {
        throw new Error("Base attack speed must be positive.");
    }

    if (attackSpeedRatio < 0) {
        throw new Error("Attack speed ratio cannot be negative.");
    }

    const bonusAttackSpeed =
        attackSpeedRatio * (totalBonusAttackSpeed / 100);

    const uncappedAttackSpeed = validateAttackSpeedValue(
        baseAttackSpeed + bonusAttackSpeed
    );

    if (uncappedAttackSpeed <= 0) {
        throw new Error("Calculated attack speed must be positive.");
    }

    return uncappedAttackSpeed;
}

// Apply attack speed restrictions
export function applyAttackSpeedCap(
    uncappedAttackSpeed: number,
    attackSpeedCap: number
): number {

    validateAttackSpeedValue(uncappedAttackSpeed);
    validateAttackSpeedValue(attackSpeedCap);

    if (uncappedAttackSpeed <= 0) {
        throw new Error("Attack speed must be positive.");
    }

    if (attackSpeedCap < minimumAttackSpeed) {
        throw new Error("Invalid attack speed cap.");
    }

    return Math.max(
        minimumAttackSpeed,
        Math.min(uncappedAttackSpeed, attackSpeedCap)
    );
}

// Calculate the time between attacks
export function calculateAttackInterval(
    attackSpeed: number
): number {

    validateAttackSpeedValue(attackSpeed);

    if (attackSpeed <= 0) {
        throw new Error("Attack speed must be positive.");
    }

    return validateAttackSpeedValue(1 / attackSpeed);
}

// Calculate the complete attack speed breakdown
export function calculateAttackSpeed(
    championStats: CalculatedChampionStats,
    itemStats: AggregatedItemStat[],
    attackSpeedCap: number
): CalculatedAttackSpeed {

    // Retrieve champion attack speed values
    const baseAttackSpeed =
        championStats.baseAttackSpeed;

    const attackSpeedRatio =
        championStats.attackSpeedRatio;

    const levelBonusAttackSpeed =
        championStats.bonusAttackSpeed;

    // Calculate bonus attack speed
    const itemBonusAttackSpeed =
        getItemBonusAttackSpeed(itemStats);

    const totalBonusAttackSpeed =
        calculateTotalBonusAttackSpeed(
            championStats,
            itemStats
        );

    // Calculate uncapped attack speed
    const uncappedAttackSpeed =
        calculateUncappedAttackSpeed(
            baseAttackSpeed,
            attackSpeedRatio,
            totalBonusAttackSpeed
        );

    // Apply attack speed restrictions
    const attackSpeed = applyAttackSpeedCap(
        uncappedAttackSpeed,
        attackSpeedCap
    );

    // Calculate attack interval
    const attackInterval =
        calculateAttackInterval(attackSpeed);

    return {
        baseAttackSpeed: baseAttackSpeed,
        attackSpeedRatio: attackSpeedRatio,
        levelBonusAttackSpeed: levelBonusAttackSpeed,
        itemBonusAttackSpeed: itemBonusAttackSpeed,
        totalBonusAttackSpeed: totalBonusAttackSpeed,
        uncappedAttackSpeed: uncappedAttackSpeed,
        attackSpeedCap: attackSpeedCap,
        attackSpeed: attackSpeed,
        attackInterval: attackInterval,
        isCapped: uncappedAttackSpeed > attackSpeedCap
    };
}