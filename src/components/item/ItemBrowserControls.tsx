import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ItemSortMode } from "../../types/ItemSortMode";
import { ItemViewMode } from "../../types/ItemViewMode";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    spacing
} from "../../theme/theme";

interface ItemBrowserControlsProps {
    viewMode: ItemViewMode;
    sortMode: ItemSortMode;
    onViewModeChange: (mode: ItemViewMode) => void;
    onSortModeChange: (mode: ItemSortMode) => void;
}

export default function ItemBrowserControls({
    viewMode,
    sortMode,
    onViewModeChange,
    onSortModeChange
}: ItemBrowserControlsProps) {

    function changeSortMode(): void {
        switch (sortMode) {
            case "name":
                onSortModeChange("costAscending");
                break;

            case "costAscending":
                onSortModeChange("costDescending");
                break;

            case "costDescending":
                onSortModeChange("name");
                break;
        }
    }

    function getSortLabel(): string {
        switch (sortMode) {
            case "costAscending":
                return "Cost: Low to High";

            case "costDescending":
                return "Cost: High to Low";

            default:
                return "Name: A-Z";
        }
    }

    return (
        <View style={styles.container}>
            <Pressable
                style={styles.sortButton}
                onPress={changeSortMode}
                accessibilityRole="button"
                accessibilityLabel={`Sort by ${getSortLabel()}`}
            >
                <Ionicons
                    name="swap-vertical-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                />

                <Text style={styles.sortText}>
                    {getSortLabel()}
                </Text>
            </Pressable>

            <View style={styles.viewControls}>
                <Pressable
                    style={[
                        styles.viewButton,
                        viewMode === "list" && styles.selectedButton
                    ]}
                    onPress={() => onViewModeChange("list")}
                    accessibilityLabel="List view"
                    accessibilityRole="button"
                    accessibilityState={{
                        selected: viewMode === "list"
                    }}
                >
                    <Ionicons
                        name="list-outline"
                        size={iconSizes.lg}
                        color={viewMode === "list"
                            ? colors.background
                            : colors.textSecondary}
                    />
                </Pressable>

                <Pressable
                    style={[
                        styles.viewButton,
                        viewMode === "grid" && styles.selectedButton
                    ]}
                    onPress={() => onViewModeChange("grid")}
                    accessibilityLabel="Grid view"
                    accessibilityRole="button"
                    accessibilityState={{
                        selected: viewMode === "grid"
                    }}
                >
                    <Ionicons
                        name="grid-outline"
                        size={iconSizes.lg}
                        color={viewMode === "grid"
                            ? colors.background
                            : colors.textSecondary}
                    />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
    },
    sortButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.sm,
    },
    sortText: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.sm,
    },
    viewControls: {
        flexDirection: "row",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        padding: spacing.xs,
        gap: spacing.xs,
    },
    viewButton: {
        padding: spacing.sm,
        borderRadius: borderRadius.sm,
    },
    selectedButton: {
        backgroundColor: colors.primary,
    },
});