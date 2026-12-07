import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ItemImage from "../item/ItemImage";

import { ItemRecord } from "../../types/ItemRecord";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface TemporaryItemSelectorProps {
    itemSlot: number | null;
    items: ItemRecord[];
    version: string;
    isEquipping: boolean;
    error: string | null;
    onSelect: (item: ItemRecord) => void;
    onClose: () => void;
}

export default function TemporaryItemSelector({
    itemSlot,
    items,
    version,
    isEquipping,
    error,
    onSelect,
    onClose
}: TemporaryItemSelectorProps) {

    return (
        <Modal
            visible={itemSlot !== null}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            Select Item — Slot {itemSlot}
                        </Text>

                        <Pressable
                            onPress={onClose}
                            disabled={isEquipping}
                            accessibilityRole="button"
                            accessibilityLabel="Close item selection"
                        >
                            <Ionicons
                                name="close"
                                size={24}
                                color={colors.textSecondary}
                            />
                        </Pressable>
                    </View>

                    <Text style={styles.description}>
                        Limited item selection. Full item
                        browser coming next.
                    </Text>

                    <ScrollView
                        style={styles.list}
                        showsVerticalScrollIndicator={false}
                    >
                        {items.map(item => (
                            <Pressable
                                key={item.ItemID}
                                style={({ pressed }) => [
                                    styles.itemOption,
                                    pressed && styles.pressed,
                                    isEquipping && styles.disabled
                                ]}
                                onPress={() => onSelect(item)}
                                disabled={isEquipping}
                            >
                                <ItemImage
                                    item={item}
                                    version={version}
                                    size={48}
                                />

                                <View style={styles.itemDetails}>
                                    <Text style={styles.itemName}>
                                        {item.ItemName}
                                    </Text>

                                    <Text style={styles.gold}>
                                        {item.TotalCost !== null
                                            ? `${item.TotalCost.toLocaleString()} G`
                                            : "Cost unavailable"}
                                    </Text>
                                </View>

                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color={colors.primary}
                                />
                            </Pressable>
                        ))}
                    </ScrollView>

                    {items.length === 0 && (
                        <Text style={styles.description}>
                            No items available.
                        </Text>
                    )}

                    {isEquipping && (
                        <ActivityIndicator
                            size="small"
                            color={colors.primary}
                        />
                    )}

                    {error !== null && (
                        <Text style={styles.error}>
                            {error}
                        </Text>
                    )}

                    <Pressable
                        style={[
                            styles.cancelButton,
                            isEquipping && styles.disabled
                        ]}
                        onPress={onClose}
                        disabled={isEquipping}
                    >
                        <Text style={styles.cancelText}>
                            Cancel
                        </Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        justifyContent: "center",
        padding: spacing.lg,
    },
    container: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        gap: spacing.md,
        maxHeight: "85%",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
    },
    title: {
        flex: 1,
        color: colors.primary,
        fontSize: fontSizes.lg,
        fontWeight: "bold",
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    list: {
        flexGrow: 0,
    },
    itemOption: {
        flexDirection: "row",
        alignItems: "center",
        padding: spacing.sm,
        gap: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    itemDetails: {
        flex: 1,
        gap: spacing.xs,
    },
    itemName: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "500",
    },
    gold: {
        color: colors.gold,
        fontSize: fontSizes.sm,
    },
    cancelButton: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        alignItems: "center",
    },
    cancelText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "500",
    },
    pressed: {
        backgroundColor: colors.surfaceElevated,
    },
    disabled: {
        opacity: 0.5,
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
    },
});