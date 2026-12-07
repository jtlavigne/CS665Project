
import {
    Modal,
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
    spacing
} from "../../theme/theme";

interface UnsavedChangesDialogProps {
    visible: boolean;
    canSave: boolean;
    onSave: () => void;
    onDiscard: () => void;
    onCancel: () => void;
}

export default function UnsavedChangesDialog({
    visible,
    canSave,
    onSave,
    onDiscard,
    onCancel
}: UnsavedChangesDialogProps) {

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View style={styles.overlay}>

                <View style={styles.dialog}>

                    <Ionicons
                        name="alert-circle-outline"
                        size={40}
                        color={colors.warning}
                    />

                    <Text style={styles.title}>
                        Unsaved Changes
                    </Text>

                    <Text style={styles.description}>
                        Your current build contains unsaved
                        changes. Would you like to save them
                        before continuing?
                    </Text>

                    <Pressable
                        disabled={!canSave}
                        onPress={onSave}
                        accessibilityRole="button"
                        style={[
                            styles.button,
                            styles.saveButton,
                            !canSave && styles.disabled
                        ]}
                    >
                        <Ionicons
                            name="save-outline"
                            size={20}
                            color={colors.background}
                        />

                        <Text style={styles.saveText}>
                            Save
                        </Text>
                    </Pressable>

                    {!canSave && (
                        <Text style={styles.note}>
                            Select a champion before saving.
                        </Text>
                    )}

                    <Pressable
                        onPress={onDiscard}
                        accessibilityRole="button"
                        style={[
                            styles.button,
                            styles.discardButton
                        ]}
                    >
                        <Ionicons
                            name="trash-outline"
                            size={20}
                            color={colors.error}
                        />

                        <Text style={styles.discardText}>
                            Discard Changes
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={onCancel}
                        accessibilityRole="button"
                        style={[
                            styles.button,
                            styles.cancelButton
                        ]}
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
        alignItems: "center",
        padding: spacing.xl
    },
    dialog: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        gap: spacing.md
    },
    title: {
        color: colors.text,
        fontSize: fontSizes.xxl,
        fontWeight: "700"
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        lineHeight: 22
    },
    button: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: borderRadius.md,
        borderWidth: 1,
        padding: spacing.md,
        minHeight: 48,
        gap: spacing.sm
    },
    saveButton: {
        backgroundColor: colors.primary,
        borderColor: colors.primary
    },
    saveText: {
        color: colors.background,
        fontSize: fontSizes.lg,
        fontWeight: "700"
    },
    discardButton: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.error
    },
    discardText: {
        color: colors.error,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    cancelButton: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border
    },
    cancelText: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm
    },
    disabled: {
        opacity: 0.5
    }
});
