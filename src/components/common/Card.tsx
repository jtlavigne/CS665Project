import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import {
    borderRadius,
    colors,
    spacing
} from "../../theme/theme";

interface CardProps {
    children: ReactNode;
}

export default function Card({ children }: CardProps) {
    return (
        <View style={styles.container}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        gap: spacing.sm,
    },
});