import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import ItemImage from "./ItemImage";

import { ItemRecord } from "../../types/ItemRecord";
import { ItemStatRecord } from "../../types/ItemStatRecord";
import { ItemViewMode } from "../../types/ItemViewMode";

import { formatItemStat } from "../../utils/formatItemStat";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    imageSizes,
    spacing
} from "../../theme/theme";

interface ItemCardProps {
    item: ItemRecord;
    stats: ItemStatRecord[];
    version: string;
    viewMode: ItemViewMode;
    imageSize?: number;
    onPress: (item: ItemRecord) => void;
}

export default function ItemCard({
    item,
    stats,
    version,
    viewMode,
    imageSize = imageSizes.item,
    onPress
}: ItemCardProps) {

    const isGrid = viewMode === "grid";

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                isGrid ? styles.grid : styles.list,
                pressed && styles.pressed
            ]}
            onPress={() => onPress(item)}
            accessibilityRole="button"
            accessibilityLabel={item.ItemName}
        >
            <ItemImage
                item={item}
                version={version}
                size={imageSize}
            />

            <View style={[
                styles.details,
                isGrid && styles.gridDetails
            ]}>
                <Text
                    style={[
                        styles.name,
                        isGrid && styles.gridName
                    ]}
                    numberOfLines={isGrid ? 2 : 1}
                >
                    {item.ItemName}
                </Text>

                <View style={styles.costRow}>
                    <Ionicons
                        name="cash-outline"
                        size={iconSizes.sm}
                        color={colors.gold}
                    />

                    <Text style={styles.cost}>
                        {item.TotalCost !== null
                            ? item.TotalCost.toLocaleString()
                            : "Unavailable"}
                    </Text>
                </View>

                {!isGrid && (
                    <View style={styles.stats}>
                        {stats.length > 0 ? (
                            stats.map(stat => (
                                <Text
                                    key={`${stat.StatID}-${stat.ModifierType}`}
                                    style={styles.stat}
                                >
                                    {formatItemStat(stat)}
                                </Text>
                            ))
                        ) : (
                            <Text style={styles.stat}>
                                No base stat bonuses
                            </Text>
                        )}
                    </View>
                )}
            </View>

            {!isGrid && (
                <Ionicons
                    name="chevron-forward-outline"
                    size={iconSizes.md}
                    color={colors.textMuted}
                />
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.sm,
        gap: spacing.md,
    },
    grid: {
        flex: 1,
        alignItems: "center",
    },
    list: {
        flexDirection: "row",
        alignItems: "center",
        padding: spacing.md,
    },
    pressed: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primary,
        opacity: 0.8,
    },
    details: {
        flex: 1,
        gap: spacing.xs,
    },
    gridDetails: {
        flex: 0,
        width: "100%",
        alignItems: "center",
    },
    name: {
        color: colors.text,
        fontSize: fontSizes.lg,
        fontWeight: "bold",
    },
    gridName: {
        fontSize: fontSizes.sm,
        textAlign: "center",
        minHeight: fontSizes.sm * 2 + 4,
    },
    costRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
    },
    cost: {
        color: colors.gold,
        fontSize: fontSizes.sm,
        fontWeight: "500",
    },
    stats: {
        gap: spacing.xs,
        marginTop: spacing.xs,
    },
    stat: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
});