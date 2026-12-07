import {
    StyleSheet,
    Text,
    View,
    useWindowDimensions
} from "react-native";

import EquipmentSlot from "./EquipmentSlot";

import { EquippedItem } from "../../types/EquippedItem";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface EquipmentGridProps {
    items: EquippedItem[];
    version: string;
    onSlotPress: (itemSlot: number) => void;
    onRemoveItem: (itemSlot: number) => void;
}

export default function EquipmentGrid({
    items,
    version,
    onSlotPress,
    onRemoveItem
}: EquipmentGridProps) {

    const { width } = useWindowDimensions();

    const columnCount = 3;

    const slotWidth = (
        width -
        spacing.lg * 2 -
        spacing.sm * (columnCount - 1)
    ) / columnCount;

    const imageSize = Math.min(
        72,
        Math.max(
            32,
            Math.floor(slotWidth - spacing.sm * 2 - 2)
        )
    );

    const itemSlots = [
        [1, 2, 3],
        [4, 5, 6]
    ];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>
                    Equipment
                </Text>

                <Text style={styles.itemCount}>
                    {items.length} / 6 Items
                </Text>
            </View>

            {itemSlots.map((row, rowIndex) => (
                <View
                    key={rowIndex}
                    style={styles.row}
                >
                    {row.map(itemSlot => {
                        const equippedItem = items.find(
                            item =>
                                item.itemSlot === itemSlot
                        ) ?? null;

                        return (
                            <EquipmentSlot
                                key={itemSlot}
                                itemSlot={itemSlot}
                                equippedItem={equippedItem}
                                version={version}
                                imageSize={imageSize}
                                onPress={onSlotPress}
                                onRemove={onRemoveItem}
                            />
                        );
                    })}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: spacing.xs,
    },
    title: {
        color: colors.primary,
        fontSize: fontSizes.lg,
        fontWeight: "bold",
    },
    itemCount: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    row: {
        flexDirection: "row",
        gap: spacing.sm,
        alignItems: "stretch",
    },
});