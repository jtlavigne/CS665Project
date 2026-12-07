import {
    StyleSheet,
    Text,
    View
} from "react-native";

import Card from "../common/Card";
import BuildStatRow from "./BuildStatRow";

import { CalculatedBuildStats } from "../../types/CalculatedBuildStats";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface BuildStatSummaryProps {
    stats: CalculatedBuildStats | null;
    error: string | null;
}

interface SummaryStat {
    name: string;
    value: number;
    color: string;
    decimals?: number;
    suffix?: string;
}

export default function BuildStatSummary({
    stats,
    error
}: BuildStatSummaryProps) {

    if (stats === null) {
        return (
            <Card>
                <Text style={
                    error !== null
                        ? styles.error
                        : styles.description
                }>
                    {error ??
                        "Select a champion to calculate statistics."}
                </Text>
            </Card>
        );
    }

    const summaryStats: SummaryStat[] = [
        {
            name: "Health",
            value: stats.health.totalValue,
            color: colors.health
        },
        {
            name: "Attack Damage",
            value: stats.attackDamage.totalValue,
            color: colors.attackDamage
        },
        {
            name: "Ability Power",
            value: stats.abilityPower.totalValue,
            color: colors.abilityPower
        },
        {
            name: "Armor",
            value: stats.armor.totalValue,
            color: colors.armor
        },
        {
            name: "Magic Resistance",
            value: stats.magicResistance.totalValue,
            color: colors.magicResistance
        },
        {
            name: "Attack Speed",
            value: stats.attackSpeed.attackSpeed,
            color: colors.attackSpeed,
            decimals: 3
        },
        {
            name: "Movement Speed",
            value: stats.movementSpeed.movementSpeed,
            color: colors.movementSpeed
        },
        {
            name: "Critical Strike Chance",
            value: stats.critChance.totalValue,
            color: colors.criticalStrike,
            suffix: "%"
        },
        {
            name: "Ability Haste",
            value: stats.abilityHaste.totalValue,
            color: colors.text
        },
        {
            name: "Physical Effective Health",
            value: stats.physicalResistance.effectiveHealth,
            color: colors.armor
        },
        {
            name: "Magical Effective Health",
            value: stats.magicalResistance.effectiveHealth,
            color: colors.magicResistance
        }
    ];

    return (
        <Card>
            {summaryStats.map((stat, index) => (
                <View key={stat.name}>
                    <BuildStatRow
                        name={stat.name}
                        value={stat.value}
                        color={stat.color}
                        decimals={stat.decimals}
                        suffix={stat.suffix}
                    />

                    {index < summaryStats.length - 1 && (
                        <View style={styles.divider} />
                    )}
                </View>
            ))}
        </Card>
    );
}

const styles = StyleSheet.create({
    divider: {
        height: 1,
        backgroundColor: colors.border,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        paddingVertical: spacing.sm,
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
    },
});