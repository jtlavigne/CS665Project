import { StyleSheet, Text, View } from "react-native";

import Card from "../common/Card";

import { CalculatedChampionStats } from "../../types/CalculatedChampionStats";
import { getStatColor } from "../../utils/getStatColor";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ChampionStatListProps {
    stats: CalculatedChampionStats;
    resourceType: string | null;
}

interface ChampionStatDisplay {
    statID: number;
    statName: string;
    value: number;
    decimals: number;
    suffix?: string;
}

export default function ChampionStatList({
    stats,
    resourceType
}: ChampionStatListProps) {

    const statRows: ChampionStatDisplay[] = [
        {
            statID: 1,
            statName: "Health",
            value: stats.health,
            decimals: 2
        },
        {
            statID: 16,
            statName: "Health Regeneration",
            value: stats.healthRegen,
            decimals: 2
        },
        {
            statID: 3,
            statName: "Attack Damage",
            value: stats.attackDamage,
            decimals: 2
        },
        {
            statID: 5,
            statName: "Armor",
            value: stats.armor,
            decimals: 2
        },
        {
            statID: 6,
            statName: "Magic Resistance",
            value: stats.magicResistance,
            decimals: 2
        },
        {
            statID: 7,
            statName: "Attack Speed",
            value: stats.attackSpeed,
            decimals: 3
        },
        {
            statID: 8,
            statName: "Critical Strike Chance",
            value: stats.critChance,
            decimals: 2,
            suffix: "%"
        },
        {
            statID: 20,
            statName: "Attack Range",
            value: stats.attackRange,
            decimals: 2
        },
        {
            statID: 10,
            statName: "Movement Speed",
            value: stats.movementSpeed,
            decimals: 2
        }
    ];

    // Include resource statistics when applicable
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
                value: stats.mana,
                decimals: 2
            },
            {
                statID: 17,
                statName: `${resourceType} Regeneration`,
                value: stats.manaRegen,
                decimals: 2
            }
        );
    }

    function formatValue(stat: ChampionStatDisplay): string {
        const value = Number(
            stat.value.toFixed(stat.decimals)
        );

        return `${value.toLocaleString()}${stat.suffix ?? ""}`;
    }

    return (
        <Card>
            {statRows.map((stat, index) => (
                <View
                    key={stat.statID}
                    style={[
                        styles.row,
                        index < statRows.length - 1 &&
                            styles.divider
                    ]}
                >
                    <View style={[
                        styles.indicator,
                        {
                            backgroundColor:
                                getStatColor(stat.statID)
                        }
                    ]}/>

                    <Text style={styles.name}>
                        {stat.statName}
                    </Text>

                    <Text style={[
                        styles.value,
                        {
                            color: getStatColor(stat.statID)
                        }
                    ]}>
                        {formatValue(stat)}
                    </Text>
                </View>
            ))}
        </Card>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.sm,
    },
    divider: {
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    indicator: {
        width: 4,
        height: 24,
        borderRadius: 2,
    },
    name: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.md,
    },
    value: {
        fontSize: fontSizes.lg,
        fontWeight: "bold",
        fontVariant: ["tabular-nums"],
    },
});