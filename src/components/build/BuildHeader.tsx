
import {
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Card from "../common/Card";

import {
    BuildEditorStatus,
    useBuildEditor
} from "../../context/BuildEditorContext";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface BuildHeaderProps {
    buildID: number | null;
    buildName: string;
    onNewBuild: () => void;
    onEditDetails?: () => void;
}

const statusLabels: Record<BuildEditorStatus, string> = {
    empty: "No build selected",
    unsaved: "Unsaved build",
    saved: "All changes saved",
    modified: "Unsaved changes"
};

const statusColors: Record<BuildEditorStatus, string> = {
    empty: colors.textMuted,
    unsaved: colors.warning,
    saved: colors.success,
    modified: colors.warning
};

export default function BuildHeader({
    buildID,
    buildName,
    onNewBuild,
    onEditDetails
}: BuildHeaderProps) {

    const { editorStatus } =
        useBuildEditor();

    const displayName =
        buildName.trim() || "New Build";

    const statusColor =
        statusColors[editorStatus];

    return (
        <Card>

            <View style={styles.container}>

                <View style={styles.details}>

                    <Text
                        style={styles.name}
                        numberOfLines={2}
                    >
                        {displayName}
                    </Text>

                    <View style={styles.statusRow}>

                        <Ionicons
                            name={
                                editorStatus === "saved"

                                    ? "checkmark-circle-outline"

                                    : editorStatus === "empty"

                                        ? "document-outline"

                                        : "alert-circle-outline"
                            }
                            size={16}
                            color={statusColor}
                        />

                        <Text style={[
                            styles.description,
                            { color: statusColor }
                        ]}>
                            {statusLabels[editorStatus]}
                        </Text>

                    </View>

                </View>

                <Pressable
                    style={({ pressed }) => [
                        styles.button,
                        pressed && styles.pressed
                    ]}
                    onPress={onNewBuild}
                    accessibilityRole="button"
                    accessibilityLabel="Create new build"
                >

                    <Ionicons
                        name="document-outline"
                        size={22}
                        color={colors.primary}
                    />

                    <Text style={styles.buttonText}>
                        New
                    </Text>

                </Pressable>

            </View>

            {buildID !== null && onEditDetails && (

                <Pressable
                    onPress={onEditDetails}
                    accessibilityRole="button"
                    accessibilityLabel="Edit build details"
                    style={styles.editButton}
                >

                    <Ionicons
                        name="create-outline"
                        size={18}
                        color={colors.primary}
                    />

                    <Text style={styles.buttonText}>
                        Edit Details
                    </Text>

                </Pressable>

            )}

        </Card>
    );
}

const styles = StyleSheet.create({

    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md
    },

    details: {
        flex: 1,
        gap: spacing.xs
    },

    name: {
        color: colors.text,
        fontSize: fontSizes.xl,
        fontWeight: "bold"
    },

    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs
    },

    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
    },

    button: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        padding: spacing.sm
    },

    buttonText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "500"
    },

    editButton: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: spacing.xs,
        paddingVertical: spacing.sm
    },

    pressed: {
        borderColor: colors.primary
    }
});
