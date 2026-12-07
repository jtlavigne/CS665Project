
import { useMemo } from "react";

import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ChampionImage from "../champion/ChampionImage";
import Card from "../common/Card";
import ItemImage from "../item/ItemImage";

import { ChampionRecord } from "../../types/ChampionRecord";
import { EquippedItem } from "../../types/EquippedItem";

import {
    calculateBuildCost
} from "../../calculations/buildCost";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    spacing
} from "../../theme/theme";

interface BuildSaveSummaryProps {
    champion: ChampionRecord;
    championLevel: number;
    items: EquippedItem[];
    version: string;
}

export default function BuildSaveSummary({
    champion,
    championLevel,
    items,
    version
}: BuildSaveSummaryProps) {

    const equipmentSlots = [1, 2, 3, 4, 5, 6];

    // Calculate the total equipment cost
    const costResult = useMemo(() => {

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

    return (
        <Card>

            <Text style={styles.title}>
                Build Summary
            </Text>

            {/* Champion information */}
            <View style={styles.championContainer}>

                <ChampionImage
                    champion={champion}
                    version={version}
                    size={76}
                />

                <View style={styles.championDetails}>

                    <Text style={styles.championName}>
                        {champion.ChampionName}
                    </Text>

                    {champion.ChampionTitle && (
                        <Text style={styles.championTitle}>
                            {champion.ChampionTitle}
                        </Text>
                    )}

                    <Text style={styles.championLevel}>
                        Level {championLevel}
                    </Text>

                </View>

            </View>

            <View style={styles.divider} />

            {/* Equipment summary */}
            <View style={styles.sectionHeader}>

                <Text style={styles.label}>
                    Equipment
                </Text>

                <Text style={styles.value}>
                    {items.length}/6
                </Text>

            </View>

            <View style={styles.equipmentContainer}>

                {equipmentSlots.map(itemSlot => {

                    const equippedItem = items.find(
                        item => item.itemSlot === itemSlot
                    );

                    return (
                        <View
                            key={itemSlot}
                            style={styles.equipmentSlot}
                            accessible={true}
                            accessibilityLabel={
                                equippedItem
                                    ? `Slot ${itemSlot}: ${
                                        equippedItem.item.ItemName
                                    }`
                                    : `Slot ${itemSlot}: Empty`
                            }
                        >

                            {equippedItem ? (
                                <ItemImage
                                    item={equippedItem.item}
                                    version={version}
                                    size={36}
                                />
                            ) : (
                                <Ionicons
                                    name="remove-outline"
                                    size={iconSizes.md}
                                    color={colors.textMuted}
                                />
                            )}

                        </View>
                    );
                })}

            </View>

            {items.length === 0 && (
                <Text style={styles.note}>
                    No items are currently equipped.
                </Text>
            )}

            <View style={styles.divider} />

            {/* Build cost */}
            <View style={styles.sectionHeader}>

                <Text style={styles.label}>
                    Total Cost
                </Text>

                {costResult.cost ? (
                    <View style={styles.costContainer}>

                        <Ionicons
                            name="cash-outline"
                            size={iconSizes.md}
                            color={colors.gold}
                        />

                        <Text style={styles.costValue}>
                            {costResult.cost.totalCost
                                .toLocaleString("en-US")}
                        </Text>

                    </View>
                ) : (
                    <Text style={styles.error}>
                        Unavailable
                    </Text>
                )}

            </View>

            {costResult.error && (
                <Text style={styles.error}>
                    {costResult.error}
                </Text>
            )}

        </Card>
    );
}

const styles = StyleSheet.create({
    title: {
        color: colors.primary,
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },
    championContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md
    },
    championDetails: {
        flex: 1,
        gap: spacing.xs
    },
    championName: {
        color: colors.text,
        fontSize: fontSizes.xl,
        fontWeight: "700"
    },
    championTitle: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
    },
    championLevel: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        marginVertical: spacing.xs
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: spacing.sm
    },
    label: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        fontWeight: "500"
    },
    value: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    equipmentContainer: {
        flexDirection: "row",
        gap: spacing.xs
    },
    equipmentSlot: {
        flex: 1,
        minWidth: 0,
        aspectRatio: 1,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden"
    },
    costContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm
    },
    costValue: {
        color: colors.gold,
        fontSize: fontSizes.xl,
        fontWeight: "700",
        fontVariant: ["tabular-nums"]
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
