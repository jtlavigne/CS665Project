import { CalculatedChampionStats } from "../types/CalculatedChampionStats";
import { ChampionRecord } from "../types/ChampionRecord";

// Calculate the champion stat growth multiplier
export function calculateGrowthMultiplier(
    level: number
): number {
    if (!Number.isInteger(level) || level < 1 || level > 18) {
        throw new Error("Champion level must be between 1 and 18.");
    }

    return (level - 1) *
        (0.7025 + 0.0175 * (level - 1));
}

// Calculate a champion stat at a given level
export function calculateScaledStat(
    baseStat: number,
    statGrowth: number,
    level: number
): number {
    const growthMultiplier = calculateGrowthMultiplier(level);

    return baseStat + statGrowth * growthMultiplier;
}

// Calculate champion stats at a selected level
export function calculateChampionStats(
    champion: ChampionRecord,
    level: number
): CalculatedChampionStats {

    const growthMultiplier = calculateGrowthMultiplier(level);

    // Validate supplemental champion data
    if (
        champion.AttackSpeedRatio === null ||
        !Number.isFinite(champion.AttackSpeedRatio) ||
        champion.AttackSpeedRatio < 0
    ) {
        throw new Error(
            `Invalid attack speed ratio for ${champion.ChampionName}.`
        );
    }

    if (
    !Number.isFinite(champion.ADGrowth) ||
        champion.ADGrowth < 0
    ) {
        throw new Error(
            `Invalid attack damage growth for ${champion.ChampionName}.`
        );
    }

    // Calculate attack speed growth
    const bonusAttackSpeed =
        champion.AttackSpeedGrowth * growthMultiplier;

    const attackSpeed =
        champion.AttackSpeed +
        champion.AttackSpeedRatio * (bonusAttackSpeed / 100);

    // Calculate champion stats
    return {
        championID: champion.ChampionID,
        championLevel: level,

        health: calculateScaledStat(
            champion.Health,
            champion.HealthGrowth,
            level
        ),

        mana: calculateScaledStat(
            champion.Mana,
            champion.ManaGrowth,
            level
        ),

        healthRegen: calculateScaledStat(
            champion.HealthRegen,
            champion.HealthRegenGrowth,
            level
        ),

        manaRegen: calculateScaledStat(
            champion.ManaRegen,
            champion.ManaRegenGrowth,
            level
        ),

        attackDamage: calculateScaledStat(
            champion.AD,
            champion.ADGrowth,
            level
        ),

        armor: calculateScaledStat(
            champion.Armor,
            champion.ArmorGrowth,
            level
        ),

        magicResistance: calculateScaledStat(
            champion.MagicResist,
            champion.MagicResistGrowth,
            level
        ),

        baseAttackSpeed: champion.AttackSpeed,
        attackSpeedRatio: champion.AttackSpeedRatio,
        bonusAttackSpeed: bonusAttackSpeed,
        attackSpeed: attackSpeed,

        attackRange: champion.AttackRange,
        movementSpeed: champion.MovementSpeed,

        critChance: calculateScaledStat(
            champion.CritChance,
            champion.CritChanceGrowth,
            level
        )
    };
}