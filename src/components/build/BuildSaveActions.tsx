
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    spacing
} from "../../theme/theme";

interface BuildSaveActionsProps {
    isExistingBuild: boolean;
    onSave: () => void;
    onCancel: () => void;
    onSaveAsNew?: () => void;
    isSaving?: boolean;
    disabled?: boolean;
    saveAsNewDisabled?: boolean;
    saveAsNewMode?: boolean;
}

export default function BuildSaveActions({
    isExistingBuild,
    onSave,
    onCancel,
    onSaveAsNew,
    isSaving = false,
    disabled = false,
    saveAsNewDisabled = false,
    saveAsNewMode = false
}: BuildSaveActionsProps) {

    const isSaveDisabled =
        disabled || isSaving;

    const isCopyDisabled =
        saveAsNewDisabled || isSaving;

    const saveLabel = isSaving

        ? "Saving Build..."

        : saveAsNewMode

            ? "Save as New"

            : isExistingBuild

                ? "Save Changes"

                : "Save Build";

    return (
        <View style={styles.container}>

            {/* Save build */}
            <Pressable
                disabled={isSaveDisabled}
                onPress={onSave}
                accessibilityRole="button"
                accessibilityLabel={saveLabel}
                accessibilityState={{
                    disabled: isSaveDisabled,
                    busy: isSaving
                }}
                style={({ pressed }) => [
                    styles.saveButton,
                    pressed && styles.savePressed,
                    isSaveDisabled && styles.disabled
                ]}
            >

                {isSaving ? (

                    <ActivityIndicator
                        size="small"
                        color={colors.background}
                    />

                ) : (

                    <Ionicons
                        name="save-outline"
                        size={iconSizes.lg}
                        color={colors.background}
                    />

                )}

                <Text style={styles.saveText}>
                    {saveLabel}
                </Text>

            </Pressable>

            {/* Save an independent copy */}
            {isExistingBuild &&
                !saveAsNewMode &&
                onSaveAsNew && (

                <Pressable
                    disabled={isCopyDisabled}
                    onPress={onSaveAsNew}
                    accessibilityRole="button"
                    accessibilityLabel="Save as New"
                    accessibilityState={{
                        disabled: isCopyDisabled
                    }}
                    style={({ pressed }) => [
                        styles.copyButton,
                        pressed && styles.secondaryPressed,
                        isCopyDisabled && styles.disabled
                    ]}
                >

                    <Ionicons
                        name="copy-outline"
                        size={iconSizes.lg}
                        color={colors.primary}
                    />

                    <Text style={styles.copyText}>
                        Save as New
                    </Text>

                </Pressable>

            )}

            {/* Cancel saving */}
            <Pressable
                disabled={isSaving}
                onPress={onCancel}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                accessibilityState={{
                    disabled: isSaving
                }}
                style={({ pressed }) => [
                    styles.cancelButton,
                    pressed && styles.secondaryPressed,
                    isSaving && styles.disabled
                ]}
            >

                <Ionicons
                    name="close-outline"
                    size={iconSizes.lg}
                    color={colors.textSecondary}
                />

                <Text style={styles.cancelText}>
                    Cancel
                </Text>

            </Pressable>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        gap: spacing.sm
    },

    saveButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primary,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        gap: spacing.sm,
        minHeight: 52
    },

    saveText: {
        color: colors.background,
        fontSize: fontSizes.lg,
        fontWeight: "700"
    },

    savePressed: {
        backgroundColor: colors.primaryDark,
        borderColor: colors.primaryDark
    },

    copyButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.sm,
        minHeight: 48
    },

    copyText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },

    cancelButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.sm,
        minHeight: 48
    },

    cancelText: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },

    secondaryPressed: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primary
    },

    disabled: {
        opacity: 0.5
    }
});
