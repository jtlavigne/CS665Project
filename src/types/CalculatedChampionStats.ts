export interface CalculatedChampionStats {
    championID: number;
    championLevel: number;

    health: number;
    mana: number;
    healthRegen: number;
    manaRegen: number;

    attackDamage: number;
    armor: number;
    magicResistance: number;

    baseAttackSpeed: number;
    attackSpeedRatio: number;
    bonusAttackSpeed: number;
    attackSpeed: number;

    attackRange: number;
    movementSpeed: number;
    critChance: number;
}