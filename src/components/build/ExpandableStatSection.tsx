import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useState } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ExpandableStatSectionProps {
    title: string;
    children: ReactNode;
    defaultExpanded?: boolean;
}

export default function ExpandableStatSection({
    title,
    children,
    defaultExpanded = false
}: ExpandableStatSectionProps) {

    const [isExpanded, setIsExpanded] =
        useState(defaultExpanded);

    return (
        <View style={styles.container}>
            <Pressable
                style={({ pressed }) => [
                    styles.header,
                    pressed && styles.pressed
                ]}
                onPress={() => setIsExpanded(
                    previous => !previous
                )}
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityState={{
                    expanded: isExpanded
                }}
            >
                <Text style={styles.title}>
                    {title}
                </Text>

                <Ionicons
                    name={
                        isExpanded
                            ? "chevron-up"
                            : "chevron-down"
                    }
                    size={20}
                    color={colors.primary}
                />
            </Pressable>

            {isExpanded && (
                <View style={styles.content}>
                    {children}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.lg,
        overflow: "hidden"
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: spacing.lg,
        gap: spacing.md
    },
    title: {
        flex: 1,
        color: colors.primary,
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },
    content: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        padding: spacing.lg,
        gap: spacing.sm
    },
    pressed: {
        backgroundColor: colors.surfaceElevated
    }
});