import { StyleSheet, Text, View } from "react-native";

import Card from "../common/Card";

import { ChampionRecord } from "../../types/ChampionRecord";
import { getStatColor } from "../../utils/getStatColor";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ChampionGrowthListProps {
    champion: ChampionRecord;
}

interface ChampionGrowthDisplay {
    statID: number;
    statName: string;
    baseValue: number;
    growthValue: number;
    growthSuffix?: string;
}

export default function ChampionGrowthList({
    champion
}: ChampionGrowthListProps) {

    const statRows: ChampionGrowthDisplay[] = [
        {
            statID: 1,
            statName: "Health",
            baseValue: champion.Health,
            growthValue: champion.HealthGrowth
        },
        {
            statID: 16,
            statName: "Health Regeneration",
            baseValue: champion.HealthRegen,
            growthValue: champion.HealthRegenGrowth
        },
        {
            statID: 3,
            statName: "Attack Damage",
            baseValue: champion.AD,
            growthValue: champion.ADGrowth
        },
        {
            statID: 5,
            statName: "Armor",
            baseValue: champion.Armor,
            growthValue: champion.ArmorGrowth
        },
        {
            statID: 6,
            statName: "Magic Resistance",
            baseValue: champion.MagicResist,
            growthValue: champion.MagicResistGrowth
        },
        {
            statID: 7,
            statName: "Attack Speed",
            baseValue: champion.AttackSpeed,
            growthValue: champion.AttackSpeedGrowth,
            growthSuffix: "%"
        }
    ];

    const resourceType = champion.ResourceType;

    if (
        resourceType?.toLowerCase() === "mana" ||
        resourceType?.toLowerCase() === "energy"
    ) {
        statRows.splice(
            1,
            0,
            {
                statID: 2,
                statName: resourceType,
                baseValue: champion.Mana,
                growthValue: champion.ManaGrowth
            },
            {
                statID: 17,
                statName: `${resourceType} Regeneration`,
                baseValue: champion.ManaRegen,
                growthValue: champion.ManaRegenGrowth
            }
        );
    }

    function formatValue(value: number): string {
        return Number(value.toFixed(3)).toLocaleString();
    }

    return (
        <Card>
            <View style={styles.header}>
                <Text style={styles.name}>
                    Statistic
                </Text>

                <Text style={styles.columnHeader}>
                    Base
                </Text>

                <Text style={styles.columnHeader}>
                    Growth
                </Text>
            </View>

            {statRows.map((stat, index) => (
                <View
                    key={stat.statID}
                    style={[
                        styles.row,
                        index < statRows.length - 1 &&
                            styles.divider
                    ]}
                >
                    <Text style={styles.name}>
                        {stat.statName}
                    </Text>

                    <Text style={styles.baseValue}>
                        {formatValue(stat.baseValue)}
                    </Text>

                    <Text style={[
                        styles.growthValue,
                        {
                            color: getStatColor(stat.statID)
                        }
                    ]}>
                        {stat.growthValue > 0 ? "+" : ""}
                        {formatValue(stat.growthValue)}
                        {stat.growthSuffix ?? ""}
                    </Text>
                </View>
            ))}

            <Text style={styles.note}>
                Growth values are scaling coefficients.
                Actual stat increases vary by champion level.
            </Text>
        </Card>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingVertical: spacing.sm,
    },
    divider: {
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    name: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.md,
    },
    columnHeader: {
        width: 64,
        textAlign: "right",
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        fontWeight: "bold",
    },
    baseValue: {
        width: 64,
        textAlign: "right",
        color: colors.text,
        fontSize: fontSizes.md,
        fontVariant: ["tabular-nums"],
    },
    growthValue: {
        width: 64,
        textAlign: "right",
        fontSize: fontSizes.md,
        fontWeight: "bold",
        fontVariant: ["tabular-nums"],
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18,
        marginTop: spacing.sm,
    },
});