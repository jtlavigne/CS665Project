import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Card from "../common/Card";
import ItemImage from "../item/ItemImage";

import { EquippedItem } from "../../types/EquippedItem";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface CurrentEquipmentProps {
    itemSlot: number;
    equippedItem: EquippedItem | null;
    version: string;
}

export default function CurrentEquipment({
    itemSlot,
    equippedItem,
    version
}: CurrentEquipmentProps) {

    return (
        <Card>
            <Text style={styles.title}>
                Equipment Slot {itemSlot}
            </Text>

            <View style={styles.container}>
                {equippedItem !== null ? (
                    <ItemImage
                        item={equippedItem.item}
                        version={version}
                        size={56}
                    />
                ) : (
                    <View style={styles.placeholder}>
                        <Ionicons
                            name="add"
                            size={28}
                            color={colors.textMuted}
                        />
                    </View>
                )}

                <View style={styles.details}>
                    <Text style={styles.itemName}>
                        {equippedItem?.item.ItemName ??
                            "Empty Slot"}
                    </Text>

                    <Text style={styles.description}>
                        {equippedItem !== null
                            ? "Select an item to replace"
                            : "Select an item to equip"}
                    </Text>

                    {equippedItem !== null && (
                        <Text style={styles.cost}>
                            {equippedItem.item.TotalCost !== null
                                ? `${equippedItem.item.TotalCost.toLocaleString()} G`
                                : "Cost unavailable"}
                        </Text>
                    )}
                </View>

                <Ionicons
                    name={
                        equippedItem !== null
                            ? "swap-horizontal"
                            : "add-circle-outline"
                    }
                    size={24}
                    color={colors.primary}
                />
            </View>
        </Card>
    );
}

const styles = StyleSheet.create({
    title: {
        color: colors.primary,
        fontSize: fontSizes.sm,
        fontWeight: "bold",
    },
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
    },
    details: {
        flex: 1,
        gap: spacing.xs,
    },
    itemName: {
        color: colors.text,
        fontSize: fontSizes.lg,
        fontWeight: "bold",
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    cost: {
        color: colors.gold,
        fontSize: fontSizes.sm,
    },
    placeholder: {
        width: 56,
        height: 56,
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        alignItems: "center",
        justifyContent: "center",
    },
});