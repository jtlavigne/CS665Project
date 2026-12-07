import { AggregatedItemStat } from "../types/AggregatedItemStats";
import { CalculatedChampionStats } from "../types/CalculatedChampionStats";
import { CalculatedMovementSpeed } from "../types/CalculatedMoveSpeed";
import {
    applyFlatModifier,
    applyPercentModifier,
    getFlatModifier,
    getPercentModifier
} from "./statModifiers";

// Validate movement speed values
function validateMovementSpeedValue(value: number): number {

    if (!Number.isFinite(value)) {
        throw new Error("Invalid movement speed value.");
    }

    return value;
}

// Retrieve flat movement speed from equipped items
export function getFlatBonusMovementSpeed(
    itemStats: AggregatedItemStat[]
): number {

    return getFlatModifier(itemStats, 10);
}

// Retrieve percentage movement speed from equipped items
export function getPercentBonusMovementSpeed(
    itemStats: AggregatedItemStat[]
): number {

    return getPercentModifier(itemStats, 10);
}

// Calculate movement speed before applying soft caps
export function calculateRawMovementSpeed(
    baseMovementSpeed: number,
    flatBonusMovementSpeed: number,
    percentBonusMovementSpeed: number
): number {

    validateMovementSpeedValue(baseMovementSpeed);
    validateMovementSpeedValue(flatBonusMovementSpeed);
    validateMovementSpeedValue(percentBonusMovementSpeed);

    if (baseMovementSpeed <= 0) {
        throw new Error("Base movement speed must be positive.");
    }

    const flatMovementSpeed = applyFlatModifier(
        baseMovementSpeed,
        flatBonusMovementSpeed
    );

    const rawMovementSpeed = applyPercentModifier(
        flatMovementSpeed,
        percentBonusMovementSpeed
    );

    if (rawMovementSpeed < 0) {
        throw new Error("Raw movement speed cannot be negative.");
    }

    return validateMovementSpeedValue(rawMovementSpeed);
}

// Apply movement speed soft caps
export function applyMovementSpeedSoftCaps(
    rawMovementSpeed: number
): number {

    validateMovementSpeedValue(rawMovementSpeed);

    if (rawMovementSpeed < 0) {
        throw new Error("Raw movement speed cannot be negative.");
    }

    if (rawMovementSpeed > 490) {
        return 230 + rawMovementSpeed * 0.5;
    }

    if (rawMovementSpeed > 415) {
        return 83 + rawMovementSpeed * 0.8;
    }

    if (rawMovementSpeed < 220) {
        return 110 + rawMovementSpeed * 0.5;
    }

    return rawMovementSpeed;
}

// Calculate the complete movement speed breakdown
export function calculateMovementSpeed(
    championStats: CalculatedChampionStats,
    itemStats: AggregatedItemStat[]
): CalculatedMovementSpeed {

    // Retrieve base and bonus movement speed
    const baseMovementSpeed =
        championStats.movementSpeed;

    const flatBonusMovementSpeed =
        getFlatBonusMovementSpeed(itemStats);

    const percentBonusMovementSpeed =
        getPercentBonusMovementSpeed(itemStats);

    // Calculate raw movement speed
    const rawMovementSpeed = calculateRawMovementSpeed(
        baseMovementSpeed,
        flatBonusMovementSpeed,
        percentBonusMovementSpeed
    );

    // Apply movement speed soft caps
    const movementSpeed = applyMovementSpeedSoftCaps(
        rawMovementSpeed
    );

    const bonusMovementSpeed = validateMovementSpeedValue(
        movementSpeed - baseMovementSpeed
    );

    const softCapAdjustment = validateMovementSpeedValue(
        movementSpeed - rawMovementSpeed
    );

    return {
        baseMovementSpeed: baseMovementSpeed,
        flatBonusMovementSpeed: flatBonusMovementSpeed,
        percentBonusMovementSpeed: percentBonusMovementSpeed,
        rawMovementSpeed: rawMovementSpeed,
        movementSpeed: movementSpeed,
        bonusMovementSpeed: bonusMovementSpeed,
        softCapAdjustment: softCapAdjustment,
        isSoftCapped: rawMovementSpeed < 220 ||
            rawMovementSpeed > 415
    };
}