import {
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ItemImage from "../item/ItemImage";

import { EquippedItem } from "../../types/EquippedItem";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface EquipmentSlotProps {
    itemSlot: number;
    equippedItem: EquippedItem | null;
    version: string;
    imageSize: number;
    onPress: (itemSlot: number) => void;
    onRemove: (itemSlot: number) => void;
}

export default function EquipmentSlot({
    itemSlot,
    equippedItem,
    version,
    imageSize,
    onPress,
    onRemove
}: EquipmentSlotProps) {

    const isUnavailable =
        equippedItem !== null &&
        (
            equippedItem.item.IsActive !== 1 ||
            equippedItem.item.IsSelectable !== 1 ||
            equippedItem.item.SummonersRift !== 1
        );

    return (
        <View style={[
            styles.container,
            isUnavailable && styles.unavailable
        ]}>
            <View style={styles.header}>
                <Text style={styles.slotNumber}>
                    Slot {itemSlot}
                </Text>

                {equippedItem !== null && (
                    <Pressable
                        style={styles.removeButton}
                        onPress={() => onRemove(itemSlot)}
                        accessibilityRole="button"
                        accessibilityLabel={
                            `Remove ${equippedItem.item.ItemName}`
                        }
                        hitSlop={4}
                    >
                        <Ionicons
                            name="close"
                            size={18}
                            color={colors.error}
                        />
                    </Pressable>
                )}
            </View>

            <Pressable
                style={({ pressed }) => [
                    styles.content,
                    pressed && styles.pressed
                ]}
                onPress={() => onPress(itemSlot)}
                accessibilityRole="button"
                accessibilityLabel={
                    equippedItem !== null
                        ? `Replace ${equippedItem.item.ItemName} in slot ${itemSlot}`
                        : `Add item to slot ${itemSlot}`
                }
            >
                {equippedItem !== null ? (
                    <ItemImage
                        item={equippedItem.item}
                        version={version}
                        size={imageSize}
                    />
                ) : (
                    <View style={[
                        styles.placeholder,
                        {
                            width: imageSize,
                            height: imageSize
                        }
                    ]}>
                        <Ionicons
                            name="add"
                            size={32}
                            color={colors.textMuted}
                        />
                    </View>
                )}

                <View style={styles.nameContainer}>
                    <Text
                        style={[
                            styles.itemName,
                            equippedItem === null &&
                                styles.emptyName
                        ]}
                        numberOfLines={2}
                    >
                        {equippedItem?.item.ItemName ??
                            "Add Item"}
                    </Text>
                </View>

                <View style={styles.costContainer}>
                    {equippedItem !== null && (
                        <>
                            <Ionicons
                                name="cash-outline"
                                size={12}
                                color={colors.gold}
                            />

                            <Text style={styles.cost}>
                                {equippedItem.item.TotalCost
                                    ?.toLocaleString() ?? "—"}
                            </Text>
                        </>
                    )}
                </View>

                {isUnavailable && (
                    <Text style={styles.warning}>
                        Unavailable
                    </Text>
                )}
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.sm,
    },
    unavailable: {
        borderColor: colors.warning,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        height: 28,
    },
    slotNumber: {
        color: colors.textMuted,
        fontSize: fontSizes.xs,
    },
    removeButton: {
        width: 28,
        height: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        flex: 1,
        alignItems: "center",
        gap: spacing.xs,
        borderRadius: borderRadius.md,
        paddingVertical: spacing.xs,
    },
    pressed: {
        backgroundColor: colors.surfaceElevated,
        opacity: 0.8,
    },
    placeholder: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        alignItems: "center",
        justifyContent: "center",
    },
    nameContainer: {
        height: 36,
        justifyContent: "center",
        alignSelf: "stretch",
    },
    itemName: {
        color: colors.text,
        fontSize: fontSizes.sm,
        fontWeight: "500",
        textAlign: "center",
    },
    emptyName: {
        color: colors.textMuted,
    },
    costContainer: {
        height: 18,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xs,
    },
    cost: {
        color: colors.gold,
        fontSize: fontSizes.xs,
        fontVariant: ["tabular-nums"],
    },
    warning: {
        color: colors.warning,
        fontSize: fontSizes.xs,
        textAlign: "center",
    },
});