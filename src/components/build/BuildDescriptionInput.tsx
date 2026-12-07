
import {
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";

import Card from "../common/Card";

import {
    maximumBuildDescriptionLength
} from "../../constants/buildMetadataRules";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface BuildDescriptionInputProps {
    value: string;
    onChangeText: (value: string) => void;
    error?: string | null;
    disabled?: boolean;
}

export default function BuildDescriptionInput({
    value,
    onChangeText,
    error = null,
    disabled = false
}: BuildDescriptionInputProps) {

    return (
        <Card>

            <View style={styles.header}>

                <Text style={styles.label}>
                    Description
                </Text>

                <Text style={[
                    styles.characterCount,
                    value.length >=
                        maximumBuildDescriptionLength &&
                        styles.limitReached
                ]}>
                    {value.length.toLocaleString("en-US")}/
                    {maximumBuildDescriptionLength.toLocaleString("en-US")}
                </Text>

            </View>

            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={
                    "Describe your build, strategy, or intended playstyle..."
                }
                placeholderTextColor={colors.textMuted}
                maxLength={maximumBuildDescriptionLength}
                editable={!disabled}
                multiline={true}
                numberOfLines={5}
                textAlignVertical="top"
                autoCapitalize="sentences"
                autoCorrect={true}
                accessibilityLabel="Build Description"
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
                    Optional notes about your build.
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
    label: {
        color: colors.text,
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
        fontSize: fontSizes.md,
        padding: spacing.md,
        minHeight: 140,
        lineHeight: 20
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
