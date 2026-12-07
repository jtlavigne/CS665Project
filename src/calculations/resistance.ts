import { CalculatedResistance } from "../types/CalculatedResistance";

// Validate numerical resistance calculations
function validateResistanceValue(value: number): number {

    if (!Number.isFinite(value)) {
        throw new Error("Invalid resistance calculation value.");
    }

    return value;
}

// Calculate the damage multiplier from resistance
export function calculateDamageMultiplier(
    resistance: number
): number {

    validateResistanceValue(resistance);

    if (resistance >= 0) {
        return 100 / (100 + resistance);
    }

    return 2 - 100 / (100 - resistance);
}

// Calculate percentage damage reduction
export function calculateDamageReduction(
    resistance: number
): number {

    const damageMultiplier =
        calculateDamageMultiplier(resistance);

    return (1 - damageMultiplier) * 100;
}

// Calculate damage after resistance
export function calculateMitigatedDamage(
    rawDamage: number,
    resistance: number
): number {

    validateResistanceValue(rawDamage);

    if (rawDamage < 0) {
        throw new Error("Damage cannot be negative.");
    }

    const damageMultiplier =
        calculateDamageMultiplier(resistance);

    return validateResistanceValue(
        rawDamage * damageMultiplier
    );
}

// Calculate effective health against a damage type
export function calculateEffectiveHealth(
    health: number,
    resistance: number
): number {

    validateResistanceValue(health);

    if (health < 0) {
        throw new Error("Health cannot be negative.");
    }

    const damageMultiplier =
        calculateDamageMultiplier(resistance);

    return validateResistanceValue(
        health / damageMultiplier
    );
}

// Calculate the complete resistance breakdown
export function calculateResistance(
    health: number,
    resistance: number
): CalculatedResistance {

    return {
        resistance: resistance,
        damageMultiplier:
            calculateDamageMultiplier(resistance),
        damageReduction:
            calculateDamageReduction(resistance),
        effectiveHealth:
            calculateEffectiveHealth(health, resistance)
    };
}