import { StyleSheet, Text, View } from "react-native";

import Card from "../common/Card";

import { ItemStatRecord } from "../../types/ItemStatRecord";
import { getStatColor } from "../../utils/getStatColor";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ItemStatListProps {
    stats: ItemStatRecord[];
}

export default function ItemStatList({
    stats
}: ItemStatListProps) {

    function formatValue(stat: ItemStatRecord): string {
        const value = Number(stat.StatValue.toFixed(2));

        const prefix = value > 0 &&
            stat.ModifierType !== "Multiplier"
            ? "+"
            : "";

        switch (stat.ModifierType) {
            case "Percent":
                return `${prefix}${value}%`;

            case "Multiplier":
                return `${value}x`;

            default:
                return `${prefix}${value}`;
        }
    }

    return (
        <Card>
            {stats.length === 0 ? (
                <Text style={styles.empty}>
                    No base stat bonuses.
                </Text>
            ) : (
                stats.map((stat, index) => (
                    <View
                        key={`${stat.StatID}-${stat.ModifierType}`}
                        style={[
                            styles.row,
                            index < stats.length - 1 &&
                                styles.divider
                        ]}
                    >
                        <View style={[
                            styles.indicator,
                            {
                                backgroundColor:
                                    getStatColor(stat.StatID)
                            }
                        ]}/>

                        <Text style={styles.name}>
                            {stat.StatName}
                        </Text>

                        <Text style={[
                            styles.value,
                            {
                                color: getStatColor(stat.StatID)
                            }
                        ]}>
                            {formatValue(stat)}
                        </Text>
                    </View>
                ))
            )}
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
    empty: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
    },
});