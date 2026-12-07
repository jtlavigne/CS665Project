import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    spacing
} from "../../theme/theme";

interface SearchBarProps {
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
}

export default function SearchBar({
    value,
    onChangeText,
    placeholder = "Search..."
}: SearchBarProps) {
    return (
        <View style={styles.container}>
            <Ionicons
                name="search-outline"
                size={iconSizes.md}
                color={colors.textSecondary}
            />

            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
                autoCapitalize="none"
            />

            {value.length > 0 && (
                <Pressable
                    onPress={() => onChangeText("")}
                    accessibilityLabel="Clear search"
                >
                    <Ionicons
                        name="close-circle-outline"
                        size={iconSizes.md}
                        color={colors.textSecondary}
                    />
                </Pressable>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
        minHeight: 48,
    },
    input: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.lg,
        paddingVertical: spacing.md,
    },
});