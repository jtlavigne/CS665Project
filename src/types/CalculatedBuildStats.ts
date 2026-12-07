import { AggregatedItemStat } from "./AggregatedItemStats";
import { CalculatedAttackSpeed } from "./CalculatedAttackSpeed";
import { CalculatedBuildCost } from "./CalculatedBuildCost";
import { CalculatedMovementSpeed } from "./CalculatedMoveSpeed";
import { CalculatedPenetration } from "./CalculatedPenetration";
import { CalculatedResistance } from "./CalculatedResistance";
import { StatBreakdown } from "./StatBreakdown";

export interface CalculatedBuildStats {
    championID: number;
    championLevel: number;
    equippedItemCount: number;

    // Primary stats
    health: StatBreakdown;
    mana: StatBreakdown;
    attackDamage: StatBreakdown;
    abilityPower: StatBreakdown;
    armor: StatBreakdown;
    magicResistance: StatBreakdown;

    // Attack stats
    attackSpeed: CalculatedAttackSpeed;
    critChance: StatBreakdown;
    uncappedCritChance: number;
    critDamage: StatBreakdown;
    attackRange: StatBreakdown;
    penetration: CalculatedPenetration;

    // Movement stats
    movementSpeed: CalculatedMovementSpeed;
    tenacity: StatBreakdown;
    slowResistance: StatBreakdown;

    // Sustain stats
    healthRegen: StatBreakdown;
    manaRegen: StatBreakdown;
    lifeSteal: StatBreakdown;
    omnivamp: StatBreakdown;
    healAndShieldPower: StatBreakdown;

    // Utility stats
    abilityHaste: StatBreakdown;
    itemHaste: StatBreakdown;
    bonusGoldPer10Seconds: StatBreakdown;
    adaptiveForce: StatBreakdown;

    // Derived stats
    abilityCooldownReduction: number;
    itemCooldownReduction: number;
    physicalResistance: CalculatedResistance;
    magicalResistance: CalculatedResistance;

    // Build cost
    buildCost: CalculatedBuildCost;

    // Aggregated item stats
    itemStats: AggregatedItemStat[];
}