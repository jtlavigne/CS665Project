// Stats that use multiplicative percentage reduction
const multiplicativeReductionStats = [
    12, 18, 22, 26
];

// Combine two percentage reduction modifiers
export function combinePercentageReductions(
    firstValue: number,
    secondValue: number
): number {

    return 100 * (
        1 -
        (1 - firstValue / 100) *
        (1 - secondValue / 100)
    );
}

// Combine stat values using the appropriate stacking rule
export function combineStatValues(
    statID: number,
    modifierType: string,
    firstValue: number,
    secondValue: number
): number {

    if (modifierType === "Multiplier") {
        return firstValue * secondValue;
    }

    if (
        modifierType === "Percent" &&
        multiplicativeReductionStats.includes(statID)
    ) {
        return combinePercentageReductions(
            firstValue,
            secondValue
        );
    }

    return firstValue + secondValue;
}