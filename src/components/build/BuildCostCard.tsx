import { useMemo } from "react";

import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Card from "../common/Card";

import { EquippedItem } from "../../types/EquippedItem";

import { calculateBuildCost } from "../../calculations/buildCost";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface BuildCostCardProps {
    items: EquippedItem[];
}

export default function BuildCostCard({
    items
}: BuildCostCardProps) {

    const result = useMemo(() => {
        try {
            return {
                cost: calculateBuildCost(items),
                error: null
            };
        }
        catch (error) {
            return {
                cost: null,
                error: String(error)
            };
        }
    }, [items]);

    const cost = result.cost;

    return (
        <Card>
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Ionicons
                        name="cash-outline"
                        size={24}
                        color={colors.gold}
                    />

                    <Text style={styles.title}>
                        Total Build Cost
                    </Text>
                </View>

                <Text style={styles.total}>
                    {cost !== null
                        ? `${cost.totalCost.toLocaleString()} G`
                        : "Unavailable"}
                </Text>
            </View>

            {cost !== null && (
                <View style={styles.details}>
                    <Text style={styles.description}>
                        Average Item Cost
                    </Text>

                    <Text style={styles.average}>
                        {Math.round(
                            cost.averageItemCost
                        ).toLocaleString()} G
                    </Text>
                </View>
            )}

            {result.error !== null && (
                <Text style={styles.error}>
                    {result.error}
                </Text>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
    },
    titleContainer: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
    },
    title: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "bold",
    },
    total: {
        color: colors.gold,
        fontSize: fontSizes.xl,
        fontWeight: "bold",
        fontVariant: ["tabular-nums"],
    },
    details: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    average: {
        color: colors.gold,
        fontSize: fontSizes.sm,
        fontVariant: ["tabular-nums"],
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.sm,
    },
});