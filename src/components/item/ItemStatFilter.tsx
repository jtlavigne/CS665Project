import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { StatRecord } from "../../types/StatRecord";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    spacing
} from "../../theme/theme";

interface ItemStatFilterProps {
    stats: StatRecord[];
    selectedStatIDs: number[];
    onChange: (statIDs: number[]) => void;
}

export default function ItemStatFilter({
    stats,
    selectedStatIDs,
    onChange
}: ItemStatFilterProps) {

    const [isExpanded, setIsExpanded] = useState(false);

    function toggleStat(statID: number): void {
        if (selectedStatIDs.includes(statID)) {
            onChange(
                selectedStatIDs.filter(id => id !== statID)
            );
        }
        else {
            onChange([...selectedStatIDs, statID]);
        }
    }

    return (
        <View style={styles.container}>
            <Pressable
                style={styles.header}
                onPress={() => setIsExpanded(!isExpanded)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isExpanded }}
            >
                <Ionicons
                    name="filter-outline"
                    size={iconSizes.md}
                    color={colors.primary}
                />

                <Text style={styles.title}>
                    Stat Filters ({selectedStatIDs.length})
                </Text>

                <Ionicons
                    name={isExpanded
                        ? "chevron-up-outline"
                        : "chevron-down-outline"}
                    size={iconSizes.md}
                    color={colors.textSecondary}
                />
            </Pressable>

            {isExpanded && (
                <View style={styles.content}>
                    <Text style={styles.description}>
                        Items must provide all selected statistics.
                    </Text>

                    <View style={styles.filters}>
                        {stats.map(stat => {
                            const isSelected =
                                selectedStatIDs.includes(stat.StatID);

                            return (
                                <Pressable
                                    key={stat.StatID}
                                    style={[
                                        styles.filter,
                                        isSelected && styles.selectedFilter
                                    ]}
                                    onPress={() => toggleStat(stat.StatID)}
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected: isSelected
                                    }}
                                >
                                    <Text style={[
                                        styles.filterText,
                                        isSelected && styles.selectedText
                                    ]}>
                                        {stat.StatName}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {selectedStatIDs.length > 0 && (
                        <Pressable onPress={() => onChange([])}>
                            <Text style={styles.clear}>
                                Clear filters
                            </Text>
                        </Pressable>
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: spacing.md,
        gap: spacing.sm,
    },
    title: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "bold",
    },
    content: {
        padding: spacing.md,
        paddingTop: 0,
        gap: spacing.md,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    filters: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm,
    },
    filter: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    selectedFilter: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    filterText: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    selectedText: {
        color: colors.background,
        fontWeight: "bold",
    },
    clear: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "500",
        textAlign: "center",
    },
});