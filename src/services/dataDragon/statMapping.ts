import { StatMapping } from "../../types/StatMapping";

// Map Data Dragon stats to database stats
export const statMapping: Record<string, StatMapping> = {
    FlatHPPoolMod: {
        statID: 1,
        modifierType: "Flat",
        multiplier: 1
    },
    FlatMPPoolMod: {
        statID: 2,
        modifierType: "Flat",
        multiplier: 1
    },
    FlatPhysicalDamageMod: {
        statID: 3,
        modifierType: "Flat",
        multiplier: 1
    },
    FlatMagicDamageMod: {
        statID: 4,
        modifierType: "Flat",
        multiplier: 1
    },
    FlatArmorMod: {
        statID: 5,
        modifierType: "Flat",
        multiplier: 1
    },
    FlatSpellBlockMod: {
        statID: 6,
        modifierType: "Flat",
        multiplier: 1
    },
    PercentAttackSpeedMod: {
        statID: 7,
        modifierType: "Percent",
        multiplier: 100
    },
    FlatCritChanceMod: {
        statID: 8,
        modifierType: "Percent",
        multiplier: 100
    },
    FlatMovementSpeedMod: {
        statID: 10,
        modifierType: "Flat",
        multiplier: 1
    },
    PercentMovementSpeedMod: {
        statID: 10,
        modifierType: "Percent",
        multiplier: 100
    },
    PercentLifeStealMod: {
        statID: 14,
        modifierType: "Percent",
        multiplier: 100
    },
    FlatHPRegenMod: {
        statID: 16,
        modifierType: "Flat",
        multiplier: 1
    }
};

// Map Data Dragon description stats to database stats
export const descriptionStatMapping: Record<string, number> = {
    "Health": 1,
    "Mana": 2,
    "Attack Damage": 3,
    "Ability Power": 4,
    "Armor": 5,
    "Magic Resist": 6,
    "Attack Speed": 7,
    "Critical Strike Chance": 8,
    "Ability Haste": 9,
    "Move Speed": 10,
    "Lethality": 11,
    "Armor Penetration": 12,
    "Magic Penetration": 13,
    "Life Steal": 14,
    "Omnivamp": 15,
    "Base Health Regen": 16,
    "Base Mana Regen": 17,
    "Tenacity": 18,
    "Critical Strike Damage": 19,
    "Attack Range": 20,
    "Heal and Shield Power": 21,
    "Slow Resistance": 22,
    "Item Haste": 23,
    "Gold Per 10 Seconds": 24,
    "Adaptive Force": 25,
};