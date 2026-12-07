
import {
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ChampionImage from "../champion/ChampionImage";
import Card from "../common/Card";
import ItemImage from "../item/ItemImage";

import { BuildDetails } from "../../types/BuildDetails";

import { calculateBuildCost } from "../../calculations/buildCost";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface SavedBuildCardProps {
    details: BuildDetails;
    version: string;
    isCurrentBuild: boolean;
    disabled?: boolean;
    onEdit: (buildID: number) => void;
    onDuplicate: (buildID: number) => void;
    onDelete: (buildID: number) => void;
}

// Format a SQLite timestamp for display
function formatDate(date: string): string {

    const parsedDate = new Date(
        date.replace(" ", "T") +
        (date.includes("T") ? "" : "Z")
    );

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString();
}

export default function SavedBuildCard({
    details,
    version,
    isCurrentBuild,
    disabled = false,
    onEdit,
    onDuplicate,
    onDelete
}: SavedBuildCardProps) {

    const { build, champion, items } = details;

    const buildCost = calculateBuildCost(items);

    const hasUnavailableItems = items.some(
        equippedItem =>
            equippedItem.item.IsActive !== 1 ||
            equippedItem.item.IsSelectable !== 1 ||
            equippedItem.item.SummonersRift !== 1
    );

    return (
        <Card>

            {/* Build information */}
            <Pressable
                disabled={disabled}
                onPress={() => onEdit(build.BuildID)}
                style={styles.header}
            >

                <ChampionImage
                    champion={champion}
                    version={version}
                    size={64}
                />

                <View style={styles.buildInformation}>

                    <Text
                        style={styles.buildName}
                        numberOfLines={2}
                    >
                        {build.BuildName}
                    </Text>

                    <Text style={styles.championName}>
                        {champion.ChampionName}
                    </Text>

                    <Text style={styles.metadata}>
                        Level {build.ChampionLevel}
                        {" · "}
                        {build.Lane ?? "No Lane"}
                    </Text>

                    <View style={styles.costRow}>

                        <Ionicons
                            name="cash-outline"
                            size={16}
                            color={colors.gold}
                        />

                        <Text style={styles.cost}>
                            {buildCost.totalCost.toLocaleString()}
                            {" Gold"}
                        </Text>

                    </View>

                </View>

                <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.textMuted}
                />

            </Pressable>

            {isCurrentBuild && (

                <View style={styles.currentBuildBadge}>

                    <Ionicons
                        name="checkmark-circle-outline"
                        size={16}
                        color={colors.success}
                    />

                    <Text style={styles.currentBuildText}>
                        Currently in Editor
                    </Text>

                </View>

            )}

            {/* Build description */}
            {!!build.BuildDescription && (

                <Text
                    style={styles.description}
                    numberOfLines={3}
                >
                    {build.BuildDescription}
                </Text>

            )}

            {/* Equipment preview */}
            <View style={styles.equipmentHeader}>

                <Text style={styles.sectionLabel}>
                    Equipment
                </Text>

                <Text style={styles.metadata}>
                    {items.length}/6 Items
                </Text>

            </View>

            <View style={styles.equipmentRow}>

                {Array.from(
                    { length: 6 },
                    (_, index) => index + 1
                ).map(itemSlot => {

                    const equippedItem = items.find(
                        item => item.itemSlot === itemSlot
                    );

                    return (
                        <View
                            key={itemSlot}
                            style={styles.equipmentSlot}
                        >

                            {equippedItem ? (

                                <ItemImage
                                    item={equippedItem.item}
                                    version={version}
                                    size={36}
                                />

                            ) : (

                                <Ionicons
                                    name="add"
                                    size={20}
                                    color={colors.textMuted}
                                />

                            )}

                        </View>
                    );
                })}

            </View>

            {hasUnavailableItems && (

                <View style={styles.warningRow}>

                    <Ionicons
                        name="warning-outline"
                        size={16}
                        color={colors.warning}
                    />

                    <Text style={styles.warning}>
                        Contains unavailable items
                    </Text>

                </View>

            )}

            {/* Modification date */}
            <Text style={styles.date}>
                Modified {formatDate(build.DateModified)}
            </Text>

            <View style={styles.divider} />

            {/* Build management actions */}
            <View style={styles.actions}>

                <Pressable
                    disabled={disabled}
                    onPress={() => onEdit(build.BuildID)}
                    style={[
                        styles.actionButton,
                        disabled && styles.disabled
                    ]}
                >

                    <Ionicons
                        name="create-outline"
                        size={18}
                        color={colors.primary}
                    />

                    <Text style={styles.actionText}>
                        Edit
                    </Text>

                </Pressable>

                <Pressable
                    disabled={disabled}
                    onPress={() => onDuplicate(build.BuildID)}
                    style={[
                        styles.actionButton,
                        disabled && styles.disabled
                    ]}
                >

                    <Ionicons
                        name="copy-outline"
                        size={18}
                        color={colors.primary}
                    />

                    <Text style={styles.actionText}>
                        Duplicate
                    </Text>

                </Pressable>

                <Pressable
                    disabled={disabled}
                    onPress={() => onDelete(build.BuildID)}
                    style={[
                        styles.actionButton,
                        disabled && styles.disabled
                    ]}
                >

                    <Ionicons
                        name="trash-outline"
                        size={18}
                        color={colors.error}
                    />

                    <Text style={styles.deleteText}>
                        Delete
                    </Text>

                </Pressable>

            </View>

        </Card>
    );
}

const styles = StyleSheet.create({

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md
    },

    buildInformation: {
        flex: 1,
        gap: spacing.xs
    },

    buildName: {
        color: colors.primaryLight,
        fontSize: fontSizes.lg,
        fontWeight: "700"
    },

    championName: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },

    metadata: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
    },

    costRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs
    },

    cost: {
        color: colors.gold,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },

    currentBuildBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs
    },

    currentBuildText: {
        color: colors.success,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },

    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        lineHeight: 20
    },

    equipmentHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: spacing.sm
    },

    sectionLabel: {
        color: colors.text,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },

    equipmentRow: {
        flexDirection: "row",
        gap: spacing.xs
    },

    equipmentSlot: {
        flex: 1,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.sm,
        overflow: "hidden"
    },

    warningRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs
    },

    warning: {
        flex: 1,
        color: colors.warning,
        fontSize: fontSizes.sm
    },

    date: {
        color: colors.textMuted,
        fontSize: fontSizes.xs
    },

    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: spacing.xs
    },

    actions: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: spacing.sm
    },

    actionButton: {
        flex: 1,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: spacing.xs,
        paddingVertical: spacing.sm
    },

    actionText: {
        color: colors.primary,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },

    deleteText: {
        color: colors.error,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },

    disabled: {
        opacity: 0.45
    }
});
