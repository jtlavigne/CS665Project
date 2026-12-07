
import type {
    ComponentProps,
    ReactNode
} from "react";

import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface SettingsSectionProps {
    title: string;
    icon: ComponentProps<typeof Ionicons>["name"];
    children: ReactNode;
}

export default function SettingsSection({
    title,
    icon,
    children
}: SettingsSectionProps) {

    return (
        <View style={styles.container}>

            <View style={styles.header}>

                <Ionicons
                    name={icon}
                    size={22}
                    color={colors.primary}
                />

                <Text style={styles.title}>
                    {title}
                </Text>

            </View>

            <View style={styles.divider} />

            <View style={styles.content}>
                {children}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        backgroundColor: colors.surfaceElevated,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: spacing.md
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm
    },

    title: {
        color: colors.text,
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },

    divider: {
        height: 1,
        backgroundColor: colors.border
    },

    content: {
        gap: spacing.sm
    }
});
