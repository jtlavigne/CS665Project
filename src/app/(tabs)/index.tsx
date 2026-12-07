
import { useEffect, useState } from "react";

import {
    useFocusEffect,
    useRouter
} from "expo-router";

import { useCallback } from "react";

import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Card from "../../components/common/Card";
import LevelSelector from "../../components/common/LevelSelector";

import BuildCostCard from "../../components/build/BuildCostCard";
import BuildHeader from "../../components/build/BuildHeader";
import BuildStatSummary from "../../components/build/BuildStatSummary";
import ChampionSelector from "../../components/build/ChampionSelector";
import DetailedBuildStats from "../../components/build/DetailedBuildStats";
import EquipmentGrid from "../../components/build/EquipmentGrid";
import UnsavedChangesDialog from "../../components/build/UnsavedChangesDialog";

import { useBuildEditor } from "../../context/BuildEditorContext";
import { useDatabase } from "../../database/databaseContext";

import { useBuildStats } from "../../hooks/useBuildStats";

import {
    getCalculationDataStatus,
    getDataVersion
} from "../../database/databaseQueries";

import {
    CalculationDataStatus
} from "../../types/CalculationDataStatus";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

export default function Index() {

    const db = useDatabase();

    const router = useRouter();

    const {
        build,
        hasUnsavedChanges,
        setChampionLevel,
        removeItem,
        clearItems,
        resetBuild,
        setPendingAction,
        clearPendingAction
    } = useBuildEditor();

    const [version, setVersion] =
        useState<string | null>(null);

    const [calculationStatus, setCalculationStatus] =
        useState<CalculationDataStatus | null>(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [showUnsavedDialog, setShowUnsavedDialog] =
        useState(false);

    const [showClearDialog, setShowClearDialog] =
        useState(false);

    const calculationResult =
        useBuildStats(build, calculationStatus);

    const isExistingBuild =
        build.buildID !== null;

    const canSaveBuild =
        build.champion !== null &&
        (
            !isExistingBuild ||
            hasUnsavedChanges
        );

    const hasUnavailableItems =
        build.items.some(
            equippedItem =>
                equippedItem.item.IsActive !== 1 ||
                equippedItem.item.IsSelectable !== 1 ||
                equippedItem.item.SummonersRift !== 1
        );

    const canSaveAsNew =
        isExistingBuild &&
        build.champion !== null &&
        !hasUnavailableItems;

    // Clear abandoned pending navigation on return
    useFocusEffect(
        useCallback(() => {

            clearPendingAction();

        }, [clearPendingAction])
    );

    // Load the current data version and calculation status
    useEffect(() => {

        let isActive = true;

        async function loadBuildEditor() {

            try {

                const dataVersion =
                    await getDataVersion(
                        db,
                        "DataDragon"
                    );

                if (!dataVersion) {
                    throw new Error(
                        "Data Dragon version is unavailable."
                    );
                }

                const status =
                    await getCalculationDataStatus(db);

                if (isActive) {
                    setVersion(dataVersion);
                    setCalculationStatus(status);
                }
            }
            catch (error) {

                console.error(
                    "Failed to initialize build editor:",
                    error
                );

                if (isActive) {
                    setError(String(error));
                }
            }
            finally {

                if (isActive) {
                    setIsLoading(false);
                }
            }
        }

        loadBuildEditor();

        return () => {
            isActive = false;
        };

    }, [db]);

    // Open champion selection
    function openChampionSelection() {

        setError(null);

        router.push("/selectChampion");
    }

    // Open item selection
    function openItemSelection(itemSlot: number) {

        if (
            !Number.isInteger(itemSlot) ||
            itemSlot < 1 ||
            itemSlot > 6
        ) {
            setError("Invalid equipment slot.");
            return;
        }

        setError(null);

        router.push({
            pathname: "/selectItem",
            params: {
                slot: String(itemSlot)
            }
        });
    }

    // Remove an equipped item
    function removeEquippedItem(itemSlot: number) {

        try {

            removeItem(itemSlot);

            setError(null);
        }
        catch (error) {

            setError(String(error));
        }
    }

    // Clear equipped items
    function confirmClearItems() {

        if (build.items.length > 0) {
            setShowClearDialog(true);
        }
    }

    function clearEquipment() {

        clearItems();

        setShowClearDialog(false);

        setError(null);
    }

    // Reset the build editor
    function createNewBuild() {

        resetBuild();

        setShowUnsavedDialog(false);

        setError(null);
    }

    // Confirm replacing the current build
    function confirmNewBuild() {

        if (!hasUnsavedChanges) {

            createNewBuild();

            return;
        }

        setShowUnsavedDialog(true);
    }

    // Save before starting a new build
    function saveBeforeNewBuild() {

        if (!build.champion) {
            return;
        }

        setShowUnsavedDialog(false);

        setPendingAction(createNewBuild);

        router.push("/saveBuild");
    }

    // Cancel the requested replacement
    function cancelNewBuild() {

        setShowUnsavedDialog(false);

        clearPendingAction();
    }

    // Open the save screen
    function openSaveBuild() {

        if (!build.champion) {
            return;
        }

        clearPendingAction();

        setError(null);

        router.push("/saveBuild");
    }

    // Save the current configuration as a copy
    function openSaveAsNew() {

        if (!canSaveAsNew) {
            return;
        }

        clearPendingAction();

        setError(null);

        router.push({
            pathname: "/saveBuild",
            params: {
                mode: "new"
            }
        });
    }

    // Display the loading state
    if (isLoading) {

        return (
            <View style={styles.centered}>

                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.description}>
                    Preparing build editor...
                </Text>

            </View>
        );
    }

    // Display initialization errors
    if (!version) {

        return (
            <View style={styles.centered}>

                <Text style={styles.error}>
                    {error ??
                        "Build editor data is unavailable."}
                </Text>

            </View>
        );
    }

    return (
        <View style={styles.container}>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                {/* Build header */}
                <BuildHeader
                    buildID={build.buildID}
                    buildName={build.buildName}
                    onNewBuild={confirmNewBuild}
                    onEditDetails={openSaveBuild}
                />

                {/* Champion selection */}
                <ChampionSelector
                    champion={build.champion}
                    version={version}
                    onPress={openChampionSelection}
                />

                {/* Champion level */}
                <LevelSelector
                    level={build.championLevel}
                    onLevelChange={setChampionLevel}
                />

                {/* Equipped items */}
                <EquipmentGrid
                    items={build.items}
                    version={version}
                    onSlotPress={openItemSelection}
                    onRemoveItem={removeEquippedItem}
                />

                {/* Build cost */}
                <BuildCostCard
                    items={build.items}
                />

                {/* Build statistics */}
                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Build Statistics
                    </Text>

                    <BuildStatSummary
                        stats={calculationResult.stats}
                        error={calculationResult.error}
                    />

                    {calculationResult.stats && (

                        <Text style={styles.note}>
                            Statistics include champion base
                            statistics, level scaling, and
                            supported item bonuses.
                        </Text>

                    )}

                </View>

                {/* Detailed build statistics */}
                {calculationResult.stats && (

                    <View style={styles.section}>

                        <Text style={styles.sectionTitle}>
                            Detailed Build Statistics
                        </Text>

                        <DetailedBuildStats
                            stats={calculationResult.stats}
                            error={calculationResult.error}
                            resourceType={
                                build.champion?.ResourceType ??
                                null
                            }
                        />

                    </View>

                )}

                {/* Build editor errors */}
                {error && (

                    <Card>

                        <Text style={styles.error}>
                            {error}
                        </Text>

                        <Pressable
                            onPress={() => setError(null)}
                        >
                            <Text style={styles.dismissText}>
                                Dismiss
                            </Text>
                        </Pressable>

                    </Card>

                )}

                {/* Build actions */}
                <View style={styles.actions}>

                    <Pressable
                        disabled={build.items.length === 0}
                        onPress={confirmClearItems}
                        accessibilityRole="button"
                        style={[
                            styles.secondaryButton,
                            build.items.length === 0 &&
                                styles.disabled
                        ]}
                    >

                        <Ionicons
                            name="trash-outline"
                            size={20}
                            color={colors.error}
                        />

                        <Text style={styles.clearText}>
                            Clear Equipment
                        </Text>

                    </Pressable>

                    <Pressable
                        disabled={!canSaveBuild}
                        onPress={openSaveBuild}
                        accessibilityRole="button"
                        style={[
                            styles.saveButton,
                            !canSaveBuild &&
                                styles.disabled
                        ]}
                    >

                        <Ionicons
                            name="save-outline"
                            size={24}
                            color={colors.background}
                        />

                        <Text style={styles.saveText}>
                            {isExistingBuild
                                ? "Save Changes"
                                : "Save Build"}
                        </Text>

                    </Pressable>

                    {isExistingBuild && (

                        <Pressable
                            disabled={!canSaveAsNew}
                            onPress={openSaveAsNew}
                            accessibilityRole="button"
                            style={[
                                styles.secondaryButton,
                                !canSaveAsNew &&
                                    styles.disabled
                            ]}
                        >

                            <Ionicons
                                name="copy-outline"
                                size={20}
                                color={colors.primary}
                            />

                            <Text style={styles.secondaryText}>
                                Save as New
                            </Text>

                        </Pressable>

                    )}

                    {!build.champion && (

                        <Text style={styles.note}>
                            Select a champion before saving
                            your build.
                        </Text>

                    )}

                    {isExistingBuild &&
                        !hasUnsavedChanges && (

                        <Text style={styles.savedNote}>
                            All changes saved.
                        </Text>

                    )}

                    {isExistingBuild &&
                        hasUnavailableItems && (

                        <Text style={styles.note}>
                            Remove unavailable equipment
                            before saving a separate copy.
                        </Text>

                    )}

                </View>

                <Text style={styles.version}>
                    Data Dragon {version}
                </Text>

            </ScrollView>

            {/* Unsaved build confirmation */}
            <UnsavedChangesDialog
                visible={showUnsavedDialog}
                canSave={build.champion !== null}
                onSave={saveBeforeNewBuild}
                onDiscard={createNewBuild}
                onCancel={cancelNewBuild}
            />

            {/* Clear equipment confirmation */}
            <Modal
                visible={showClearDialog}
                transparent={true}
                animationType="fade"
                onRequestClose={() =>
                    setShowClearDialog(false)
                }
            >

                <View style={styles.modalOverlay}>

                    <View style={styles.modalContent}>

                        <Text style={styles.sectionTitle}>
                            Clear Equipment
                        </Text>

                        <Text style={styles.description}>
                            Remove all equipped items
                            from this build?
                        </Text>

                        <Pressable
                            onPress={clearEquipment}
                            style={styles.secondaryButton}
                        >
                            <Text style={styles.clearText}>
                                Clear Equipment
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() =>
                                setShowClearDialog(false)
                            }
                            style={styles.secondaryButton}
                        >
                            <Text style={styles.secondaryText}>
                                Cancel
                            </Text>
                        </Pressable>

                    </View>

                </View>

            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background
    },
    content: {
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.md
    },
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: spacing.lg,
        gap: spacing.md
    },
    section: {
        gap: spacing.sm
    },
    sectionTitle: {
        color: colors.primary,
        fontSize: fontSizes.xl,
        fontWeight: "700"
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        lineHeight: 20
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md
    },
    dismissText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    actions: {
        gap: spacing.sm
    },
    secondaryButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        minHeight: 48,
        gap: spacing.sm
    },
    secondaryText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    clearText: {
        color: colors.error,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    saveButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.primary,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        minHeight: 52,
        gap: spacing.sm
    },
    saveText: {
        color: colors.background,
        fontSize: fontSizes.lg,
        fontWeight: "700"
    },
    savedNote: {
        color: colors.success,
        fontSize: fontSizes.sm,
        textAlign: "center"
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    version: {
        color: colors.textMuted,
        fontSize: fontSizes.xs,
        textAlign: "center"
    },
    disabled: {
        opacity: 0.4
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        justifyContent: "center",
        alignItems: "center",
        padding: spacing.xl
    },
    modalContent: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        gap: spacing.md
    }
});
