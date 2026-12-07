import { CalculatedBuildStats } from "../types/CalculatedBuildStats";
import { ChampionRecord } from "../types/ChampionRecord";
import { EquippedItem } from "../types/EquippedItem";

import { calculateChampionStats } from "./championStats";
import { aggregateItemStats } from "./itemStats";

import {
    calculateBasePercentStatBreakdown,
    calculateFlatStatBreakdown,
    calculatePercentPointStatBreakdown,
    getFlatModifier,
    getPercentModifier
} from "./statModifiers";

import { calculateAttackSpeed } from "./attackSpeed";
import { getAttackSpeedCap } from "./attackSpeedRules";
import { calculateBuildCost } from "./buildCost";
import { calculateCooldownReduction } from "./haste";
import { calculateMovementSpeed } from "./movementSpeed";
import { calculatePenetration } from "./penetration";
import { calculateResistance } from "./resistance";

import {
    calculateCriticalStrikeChance,
    calculateCriticalStrikeDamage,
    calculateUncappedCriticalStrikeChance
} from "./criticalStrike";

export function calculateBuildStats(
    champion: ChampionRecord,
    championLevel: number,
    equippedItems: EquippedItem[]
): CalculatedBuildStats {

    // Validate equipment slots
    if (equippedItems.length > 6) {
        throw new Error(
            "A build cannot contain more than six items."
        );
    }

    const usedSlots = new Set<number>();

    for (const equippedItem of equippedItems) {
        const itemSlot = equippedItem.itemSlot;

        if (
            !Number.isInteger(itemSlot) ||
            itemSlot < 1 ||
            itemSlot > 6
        ) {
            throw new Error(
                `Invalid equipment slot: ${itemSlot}`
            );
        }

        if (usedSlots.has(itemSlot)) {
            throw new Error(
                `Duplicate equipment slot: ${itemSlot}`
            );
        }

        usedSlots.add(itemSlot);
    }

    // Calculate champion and item statistics
    const championStats = calculateChampionStats(
        champion,
        championLevel
    );

    const itemStats =
        aggregateItemStats(equippedItems);

    // Primary statistics
    const health = calculateFlatStatBreakdown(
        championStats.health,
        getFlatModifier(itemStats, 1)
    );

    const mana = calculateFlatStatBreakdown(
        championStats.mana,
        getFlatModifier(itemStats, 2)
    );

    const attackDamage = calculateFlatStatBreakdown(
        championStats.attackDamage,
        getFlatModifier(itemStats, 3)
    );

    const abilityPower = calculateFlatStatBreakdown(
        0,
        getFlatModifier(itemStats, 4)
    );

    const armor = calculateFlatStatBreakdown(
        championStats.armor,
        getFlatModifier(itemStats, 5)
    );

    const magicResistance = calculateFlatStatBreakdown(
        championStats.magicResistance,
        getFlatModifier(itemStats, 6)
    );

    // Attack speed
    const attackSpeed = calculateAttackSpeed(
        championStats,
        itemStats,
        getAttackSpeedCap(champion.ChampionID)
    );

    // Critical strike statistics
    const uncappedCritChance =
        calculateUncappedCriticalStrikeChance(
            championStats.critChance,
            itemStats
        );

    const critChance =
        calculateCriticalStrikeChance(
            championStats.critChance,
            itemStats
        );

    const critDamage =
        calculateCriticalStrikeDamage(itemStats);

    const attackRange = calculateFlatStatBreakdown(
        championStats.attackRange,
        getFlatModifier(itemStats, 20)
    );

    // Penetration
    const penetration =
        calculatePenetration(itemStats);

    // Movement and utility
    const movementSpeed = calculateMovementSpeed(
        championStats,
        itemStats
    );

    const tenacity = calculatePercentPointStatBreakdown(
        0,
        getPercentModifier(itemStats, 18)
    );

    const slowResistance =
        calculatePercentPointStatBreakdown(
            0,
            getPercentModifier(itemStats, 22)
        );

    // Regeneration and sustain
    const healthRegen =
        calculateBasePercentStatBreakdown(
            championStats.healthRegen,
            getFlatModifier(itemStats, 16),
            getPercentModifier(itemStats, 16)
        );

    const manaRegen =
        calculateBasePercentStatBreakdown(
            championStats.manaRegen,
            getFlatModifier(itemStats, 17),
            getPercentModifier(itemStats, 17)
        );

    const lifeSteal = calculatePercentPointStatBreakdown(
        0,
        getPercentModifier(itemStats, 14)
    );

    const omnivamp = calculatePercentPointStatBreakdown(
        0,
        getPercentModifier(itemStats, 15)
    );

    const healAndShieldPower =
        calculatePercentPointStatBreakdown(
            0,
            getPercentModifier(itemStats, 21)
        );

    // Haste and cooldown reduction
    const abilityHaste = calculateFlatStatBreakdown(
        0,
        getFlatModifier(itemStats, 9)
    );

    const itemHaste = calculateFlatStatBreakdown(
        0,
        getFlatModifier(itemStats, 23)
    );

    const abilityCooldownReduction =
        calculateCooldownReduction(
            abilityHaste.totalValue
        );

    const itemCooldownReduction =
        calculateCooldownReduction(
            itemHaste.totalValue
        );

    // Additional statistics
    const bonusGoldPer10Seconds =
        calculateFlatStatBreakdown(
            0,
            getFlatModifier(itemStats, 24)
        );

    const adaptiveForce = calculateFlatStatBreakdown(
        0,
        getFlatModifier(itemStats, 25)
    );

    // Resistance and effective health
    const physicalResistance = calculateResistance(
        health.totalValue,
        armor.totalValue
    );

    const magicalResistance = calculateResistance(
        health.totalValue,
        magicResistance.totalValue
    );

    // Build cost
    const buildCost =
        calculateBuildCost(equippedItems);

    return {
        championID: champion.ChampionID,
        championLevel: championLevel,
        equippedItemCount: equippedItems.length,

        health: health,
        mana: mana,
        attackDamage: attackDamage,
        abilityPower: abilityPower,
        armor: armor,
        magicResistance: magicResistance,

        attackSpeed: attackSpeed,
        critChance: critChance,
        uncappedCritChance: uncappedCritChance,
        critDamage: critDamage,
        attackRange: attackRange,
        penetration: penetration,

        movementSpeed: movementSpeed,
        tenacity: tenacity,
        slowResistance: slowResistance,

        healthRegen: healthRegen,
        manaRegen: manaRegen,
        lifeSteal: lifeSteal,
        omnivamp: omnivamp,
        healAndShieldPower: healAndShieldPower,

        abilityHaste: abilityHaste,
        itemHaste: itemHaste,
        bonusGoldPer10Seconds: bonusGoldPer10Seconds,
        adaptiveForce: adaptiveForce,

        abilityCooldownReduction:
            abilityCooldownReduction,

        itemCooldownReduction:
            itemCooldownReduction,

        physicalResistance: physicalResistance,
        magicalResistance: magicalResistance,

        buildCost: buildCost,
        itemStats: itemStats
    };
}