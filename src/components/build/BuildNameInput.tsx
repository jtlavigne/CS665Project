
import {
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";

import Card from "../common/Card";

import {
    maximumBuildNameLength
} from "../../constants/buildMetadataRules";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface BuildNameInputProps {
    value: string;
    onChangeText: (value: string) => void;
    error?: string | null;
    disabled?: boolean;
}

export default function BuildNameInput({
    value,
    onChangeText,
    error = null,
    disabled = false
}: BuildNameInputProps) {

    return (
        <Card>

            <View style={styles.header}>

                <View style={styles.labelContainer}>
                    <Text style={styles.label}>
                        Build Name
                    </Text>

                    <Text style={styles.required}>
                        *
                    </Text>
                </View>

                <Text style={[
                    styles.characterCount,
                    value.length >= maximumBuildNameLength &&
                        styles.limitReached
                ]}>
                    {value.length}/{maximumBuildNameLength}
                </Text>

            </View>

            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder="Enter build name"
                placeholderTextColor={colors.textMuted}
                maxLength={maximumBuildNameLength}
                editable={!disabled}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="done"
                accessibilityLabel="Build Name"
                style={[
                    styles.input,
                    error && styles.invalidInput,
                    disabled && styles.disabled
                ]}
            />

            {error ? (
                <Text
                    style={styles.error}
                    accessibilityLiveRegion="polite"
                >
                    {error}
                </Text>
            ) : (
                <Text style={styles.description}>
                    Give your build a recognizable name.
                </Text>
            )}

        </Card>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: spacing.sm
    },
    labelContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs
    },
    label: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    required: {
        color: colors.error,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    characterCount: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        fontVariant: ["tabular-nums"]
    },
    limitReached: {
        color: colors.warning
    },
    input: {
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        color: colors.text,
        fontSize: fontSizes.lg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        minHeight: 48
    },
    invalidInput: {
        borderColor: colors.error
    },
    description: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    disabled: {
        opacity: 0.5
    }
});
