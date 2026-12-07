// Calculate percentage cooldown reduction
export function calculateCooldownReduction(
    haste: number
): number {

    if (!Number.isFinite(haste) || haste < 0) {
        throw new Error("Invalid haste value.");
    }

    return (haste / (100 + haste)) * 100;
}

// Calculate cooldown after applying haste
export function calculateCooldown(
    baseCooldown: number,
    haste: number
): number {

    if (!Number.isFinite(baseCooldown) ||
        baseCooldown < 0) {

        throw new Error("Invalid base cooldown.");
    }

    if (!Number.isFinite(haste) || haste < 0) {
        throw new Error("Invalid haste value.");
    }

    return baseCooldown * (100 / (100 + haste));
}