import { AggregatedItemStat } from "../types/AggregatedItemStats";
import { CalculatedPenetration } from "../types/CalculatedPenetration";
import {
    getFlatModifier,
    getPercentModifier
} from "./statModifiers";

// Validate penetration values
function validatePenetration(
    flatPenetration: number,
    percentPenetration: number
): void {

    if (!Number.isFinite(flatPenetration) ||
        flatPenetration < 0) {

        throw new Error("Invalid flat penetration.");
    }

    if (!Number.isFinite(percentPenetration) ||
        percentPenetration < 0 ||
        percentPenetration > 100) {

        throw new Error("Invalid percentage penetration.");
    }
}

// Retrieve penetration from equipped items
export function calculatePenetration(
    itemStats: AggregatedItemStat[]
): CalculatedPenetration {

    const lethality = getFlatModifier(itemStats, 11);

    const percentArmorPenetration =
        getPercentModifier(itemStats, 12);

    const flatMagicPenetration =
        getFlatModifier(itemStats, 13);

    const percentMagicPenetration =
        getPercentModifier(itemStats, 26);

    validatePenetration(
        lethality,
        percentArmorPenetration
    );

    validatePenetration(
        flatMagicPenetration,
        percentMagicPenetration
    );

    return {
        lethality: lethality,
        percentArmorPenetration: percentArmorPenetration,
        flatMagicPenetration: flatMagicPenetration,
        percentMagicPenetration: percentMagicPenetration
    };
}

// Apply penetration to a target's resistance
export function applyPenetration(
    resistance: number,
    flatPenetration: number,
    percentPenetration: number
): number {

    if (!Number.isFinite(resistance)) {
        throw new Error("Invalid resistance value.");
    }

    validatePenetration(
        flatPenetration,
        percentPenetration
    );

    // Penetration does not affect negative resistance
    if (resistance <= 0) {
        return resistance;
    }

    // Apply percentage penetration first
    const remainingResistance =
        resistance * (1 - percentPenetration / 100);

    // Apply flat penetration
    return Math.max(
        0,
        remainingResistance - flatPenetration
    );
}

// Calculate effective target armor
export function calculateEffectiveArmor(
    targetArmor: number,
    penetration: CalculatedPenetration
): number {

    return applyPenetration(
        targetArmor,
        penetration.lethality,
        penetration.percentArmorPenetration
    );
}

// Calculate effective target magic resistance
export function calculateEffectiveMagicResistance(
    targetMagicResistance: number,
    penetration: CalculatedPenetration
): number {

    return applyPenetration(
        targetMagicResistance,
        penetration.flatMagicPenetration,
        penetration.percentMagicPenetration
    );
}