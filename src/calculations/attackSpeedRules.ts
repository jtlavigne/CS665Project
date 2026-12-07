// Default attack speed restrictions
export const defaultAttackSpeedCap = 3.003;
export const minimumAttackSpeed = 0.2;

// Champion-specific attack speed caps
const championAttackSpeedCaps: Record<number, number> = {
    200: 9999,  // Bel'Veth
    221: 1.5    // Zeri
};

// Retrieve the attack speed cap for a champion
export function getAttackSpeedCap(
    championID: number
): number {

    return championAttackSpeedCaps[championID] ??
        defaultAttackSpeedCap;
}