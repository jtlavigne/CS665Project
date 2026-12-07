
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { CalculatedBuildStats } from "../../types/CalculatedBuildStats";

import Card from "../common/Card";

import ExpandableStatSection from "./ExpandableStatSection";
import StatBreakdownList, {
    StatBreakdownEntry
} from "./StatBreakdownList";

import AttackSpeedDetails from "./AttackSpeedDetails";
import BuildStatRow from "./BuildStatRow";
import EffectiveHealthDetails from "./EffectiveHealthDetails";
import MovementSpeedDetails from "./MovementSpeedDetails";
import PenetrationDetails from "./PenetrationDetails";
import ResistanceDetails from "./ResistanceDetails";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface DetailedBuildStatsProps {
    stats: CalculatedBuildStats | null;
    error: string | null;
    resourceType: string | null;
}

export default function DetailedBuildStats({
    stats,
    error,
    resourceType
}: DetailedBuildStatsProps) {

    if (error) {
        return (
            <Card>
                <Text style={styles.error}>
                    {error}
                </Text>
            </Card>
        );
    }

    if (!stats) {
        return (
            <Card>
                <Text style={styles.placeholder}>
                    Select a champion to view detailed
                    build statistics.
                </Text>
            </Card>
        );
    }

    // Determine champion resource type
    const normalizedResourceType =
        resourceType?.trim().toLowerCase() ?? "";

    const usesMana =
        normalizedResourceType === "mana";

    const usesEnergy =
        normalizedResourceType === "energy";

    // Primary statistics
    const primaryStats: StatBreakdownEntry[] = [
        {
            name: "Health",
            breakdown: stats.health,
            color: colors.health
        },
        {
            name: "Attack Damage",
            breakdown: stats.attackDamage,
            color: colors.attackDamage
        },
        {
            name: "Ability Power",
            breakdown: stats.abilityPower,
            color: colors.abilityPower
        },
        {
            name: "Armor",
            breakdown: stats.armor,
            color: colors.armor
        },
        {
            name: "Magic Resistance",
            breakdown: stats.magicResistance,
            color: colors.magicResistance
        }
    ];

    if (usesMana || usesEnergy) {
        primaryStats.splice(1, 0, {
            name: usesEnergy ? "Energy" : "Mana",
            breakdown: stats.mana,
            color: colors.mana
        });
    }

    // Offensive statistics
    const offensiveStats: StatBreakdownEntry[] = [
        {
            name: "Critical Strike Chance",
            breakdown: stats.critChance,
            color: colors.criticalStrike,
            suffix: "%"
        },
        {
            name: "Critical Strike Damage",
            breakdown: stats.critDamage,
            color: colors.criticalStrike,
            suffix: "%"
        },
        {
            name: "Attack Range",
            breakdown: stats.attackRange,
            color: colors.attackDamage
        }
    ];

    // Movement resistance statistics
    const movementResistanceStats: StatBreakdownEntry[] = [
        {
            name: "Tenacity",
            breakdown: stats.tenacity,
            suffix: "%"
        },
        {
            name: "Slow Resistance",
            breakdown: stats.slowResistance,
            color: colors.movementSpeed,
            suffix: "%"
        }
    ];

    // Sustain statistics
    const sustainStats: StatBreakdownEntry[] = [
        {
            name: "Health Regeneration",
            breakdown: stats.healthRegen,
            color: colors.health
        },
        {
            name: "Life Steal",
            breakdown: stats.lifeSteal,
            color: colors.health,
            suffix: "%"
        },
        {
            name: "Omnivamp",
            breakdown: stats.omnivamp,
            color: colors.health,
            suffix: "%"
        },
        {
            name: "Heal and Shield Power",
            breakdown: stats.healAndShieldPower,
            color: colors.health,
            suffix: "%"
        }
    ];

    if (usesMana || usesEnergy) {
        sustainStats.splice(1, 0, {
            name: usesEnergy
                ? "Energy Regeneration"
                : "Mana Regeneration",
            breakdown: stats.manaRegen,
            color: colors.mana
        });
    }

    // Utility statistics
    const utilityStats: StatBreakdownEntry[] = [
        {
            name: "Ability Haste",
            breakdown: stats.abilityHaste,
            color: colors.abilityPower
        },
        {
            name: "Item Haste",
            breakdown: stats.itemHaste
        },
        {
            name: "Bonus Gold per 10 Seconds",
            breakdown: stats.bonusGoldPer10Seconds,
            color: colors.gold
        },
        {
            name: "Adaptive Force",
            breakdown: stats.adaptiveForce,
            color: colors.abilityPower
        }
    ];

    const excessCritChance = Math.max(
        0,
        stats.uncappedCritChance -
        stats.critChance.totalValue
    );

    return (
        <View style={styles.container}>

            <Text style={styles.description}>
                Expand each category to view the
                calculated statistics and their
                individual contributions.
            </Text>

            {/* Primary statistics */}
            <ExpandableStatSection
                title="Primary Statistics"
                defaultExpanded={true}
            >
                <StatBreakdownList
                    stats={primaryStats}
                />

                {!usesMana &&
                    stats.mana.bonusValue !== 0 && (
                    <Text style={styles.note}>
                        Item mana bonuses are present
                        but this champion does not
                        use mana.
                    </Text>
                )}
            </ExpandableStatSection>

            {/* Offensive statistics */}
            <ExpandableStatSection
                title="Offensive Statistics"
            >
                <StatBreakdownList
                    stats={offensiveStats}
                />

                <View style={styles.divider} />

                <BuildStatRow
                    name="Uncapped Critical Strike Chance"
                    value={stats.uncappedCritChance}
                    suffix="%"
                    color={colors.criticalStrike}
                />

                {excessCritChance > 0 && (
                    <View style={styles.warning}>
                        <Text style={styles.warningTitle}>
                            Critical Strike Chance Capped
                        </Text>

                        <Text style={styles.warningText}>
                            {Number(
                                excessCritChance.toFixed(2)
                            )}% critical strike chance
                            exceeds the current
                            critical strike cap.
                        </Text>
                    </View>
                )}
            </ExpandableStatSection>

            {/* Attack speed */}
            <ExpandableStatSection
                title="Attack Speed"
            >
                <AttackSpeedDetails
                    stats={stats.attackSpeed}
                />
            </ExpandableStatSection>

            {/* Movement speed */}
            <ExpandableStatSection
                title="Movement Speed"
            >
                <MovementSpeedDetails
                    stats={stats.movementSpeed}
                />
            </ExpandableStatSection>

            {/* Movement resistance */}
            <ExpandableStatSection
                title="Movement Resistance"
            >
                <StatBreakdownList
                    stats={movementResistanceStats}
                />
            </ExpandableStatSection>

            {/* Penetration */}
            <ExpandableStatSection
                title="Penetration"
            >
                <PenetrationDetails
                    stats={stats.penetration}
                />
            </ExpandableStatSection>

            {/* Sustain statistics */}
            <ExpandableStatSection
                title="Sustain Statistics"
            >
                <StatBreakdownList
                    stats={sustainStats}
                />

                <Text style={styles.note}>
                    Regeneration values are displayed
                    per five seconds.
                </Text>
            </ExpandableStatSection>

            {/* Utility statistics */}
            <ExpandableStatSection
                title="Utility Statistics"
            >
                <StatBreakdownList
                    stats={utilityStats}
                />

                <View style={styles.divider} />

                <BuildStatRow
                    name="Ability Cooldown Reduction"
                    value={stats.abilityCooldownReduction}
                    suffix="%"
                    color={colors.abilityPower}
                />

                <BuildStatRow
                    name="Item Cooldown Reduction"
                    value={stats.itemCooldownReduction}
                    suffix="%"
                />

                {stats.adaptiveForce.totalValue !== 0 && (
                    <Text style={styles.note}>
                        Adaptive force is displayed
                        separately. Its conversion into
                        attack damage or ability power
                        is not currently implemented.
                    </Text>
                )}
            </ExpandableStatSection>

            {/* Resistance statistics */}
            <ExpandableStatSection
                title="Resistance"
            >
                <ResistanceDetails
                    title="Physical Defense"
                    resistanceName="Armor"
                    stats={stats.physicalResistance}
                    color={colors.armor}
                />

                <View style={styles.sectionDivider} />

                <ResistanceDetails
                    title="Magical Defense"
                    resistanceName="Magic Resistance"
                    stats={stats.magicalResistance}
                    color={colors.magicResistance}
                />
            </ExpandableStatSection>

            {/* Effective health */}
            <ExpandableStatSection
                title="Effective Health"
            >
                <EffectiveHealthDetails
                    health={stats.health.totalValue}
                    physicalResistance={
                        stats.physicalResistance
                    }
                    magicalResistance={
                        stats.magicalResistance
                    }
                />
            </ExpandableStatSection>

            <Text style={styles.note}>
                Detailed statistics include champion
                base statistics, level scaling and
                supported unconditional item bonuses.
                Champion-specific mechanics, abilities,
                conditional item passives and temporary
                effects are not included.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.md
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    placeholder: {
        color: colors.textSecondary,
        fontSize: fontSizes.md
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        marginVertical: spacing.xs
    },
    sectionDivider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: spacing.lg
    },
    warning: {
        backgroundColor: colors.surfaceElevated,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.xs
    },
    warningTitle: {
        color: colors.warning,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    warningText: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
