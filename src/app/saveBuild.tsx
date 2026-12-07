
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    Stack,
    useFocusEffect,
    useLocalSearchParams,
    useRouter
} from "expo-router";

import {
    ActivityIndicator,
    Keyboard,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

import Card from "../components/common/Card";

import BuildMetadataForm from "../components/build/BuildMetadataForm";
import BuildSaveActions from "../components/build/BuildSaveActions";
import BuildSaveSummary from "../components/build/BuildSaveSummary";

import { useBuildEditor } from "../context/BuildEditorContext";
import { useDatabase } from "../database/databaseContext";

import { getDataVersion } from "../database/databaseQueries";

import {
    saveBuild,
    saveBuildAsNew
} from "../services/builds/buildPersistence";

import {
    BuildLane,
    BuildMetadata
} from "../types/BuildMetadata";

import { BuildPersistenceResult } from "../types/BuildPersistenceResult";

import {
    buildLanes,
    maximumBuildDescriptionLength,
    maximumBuildNameLength
} from "../constants/buildMetadataRules";

import {
    areBuildSnapshotsEqual,
    createBuildSnapshot
} from "../utils/buildSnapshot";

import {
    colors,
    fontSizes,
    spacing
} from "../theme/theme";

// Normalize the editor lane
function normalizeLane(
    lane: string | null
): BuildLane | null {

    return buildLanes.find(
        buildLane => buildLane === lane
    ) ?? null;
}

// Generate a default name for a copied build
function createCopyName(name: string): string {

    const suffix = " (Copy)";

    return name.slice(
        0,
        maximumBuildNameLength - suffix.length
    ).trimEnd() + suffix;
}

export default function SaveBuild() {

    const db = useDatabase();

    const router = useRouter();

    const { mode, returnTo } =
        useLocalSearchParams<{
            mode?: string;
            returnTo?: string;
        }>();

    const {
        build,
        savedSnapshot,
        loadBuild,
        clearPendingAction,
        runPendingAction
    } = useBuildEditor();

    const [saveAsNewMode, setSaveAsNewMode] =
        useState(
            mode === "new" &&
            build.buildID !== null
        );

    const [metadata, setMetadata] =
        useState<BuildMetadata>(() => ({

            buildName:
                mode === "new" &&
                build.buildID !== null

                    ? createCopyName(build.buildName)

                    : build.buildName,

            buildDescription:
                build.buildDescription,

            lane:
                normalizeLane(build.lane)
        }));

    const [version, setVersion] =
        useState<string | null>(null);

    const [isLoading, setIsLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [saveError, setSaveError] =
        useState<string | null>(null);

    const [showErrors, setShowErrors] =
        useState(false);

    const [isSaving, setIsSaving] =
        useState(false);

    const [saveResult, setSaveResult] =
        useState<BuildPersistenceResult | null>(
            null
        );

    const savingRef =
        useRef(false);

    const committedRef =
        useRef(false);

    const navigationHandledRef =
        useRef(false);

    const isExistingBuild =
        build.buildID !== null;

    const isSaveComplete =
        saveResult !== null;

    const isNavigationLocked =
        isSaving || isSaveComplete;

    // Clear pending actions when leaving without saving
    useFocusEffect(
        useCallback(() => {

            return () => {

                if (
                    !savingRef.current &&
                    !committedRef.current
                ) {
                    clearPendingAction();
                }
            };

        }, [clearPendingAction])
    );

    // Retrieve the current Data Dragon version
    useEffect(() => {

        let active = true;

        async function loadVersion() {

            try {

                const currentVersion =
                    await getDataVersion(
                        db,
                        "DataDragon"
                    );

                if (!currentVersion) {
                    throw new Error(
                        "Data Dragon version is unavailable."
                    );
                }

                if (active) {
                    setVersion(currentVersion);
                }
            }
            catch (error) {

                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : String(error)
                    );
                }
            }
            finally {

                if (active) {
                    setIsLoading(false);
                }
            }
        }

        loadVersion();

        return () => {
            active = false;
        };

    }, [db]);

    // Navigate after saving is complete
    useEffect(() => {

        if (
            !saveResult ||
            isSaving ||
            navigationHandledRef.current
        ) {
            return;
        }

        navigationHandledRef.current = true;

        async function finishSaving() {

            try {

                await runPendingAction();
            }
            catch (error) {

                console.error(
                    "Build saved, but the requested action failed:",
                    error
                );

                setSaveError(
                    "Your build was saved, but the requested navigation could not be completed."
                );

                setSaveResult(null);

                return;
            }

            if (returnTo === "build") {

                router.dismissTo("/");
            }
            else if (router.canGoBack()) {

                router.back();
            }
            else {

                router.replace("/");
            }
        }

        void finishSaving();

    }, [
        saveResult,
        isSaving,
        router,
        runPendingAction,
        returnTo
    ]);

    // Validate the metadata draft
    const nameError =
        metadata.buildName.trim().length === 0

            ? "A build name is required."

            : metadata.buildName.length >
                maximumBuildNameLength

                ? `Build name cannot exceed ${
                    maximumBuildNameLength
                } characters.`

                : null;

    const descriptionError =
        metadata.buildDescription.length >
        maximumBuildDescriptionLength

            ? `Description cannot exceed ${
                maximumBuildDescriptionLength
            } characters.`

            : null;

    const isValid =
        nameError === null &&
        descriptionError === null;

    // Include metadata changes in the comparison
    const draftSnapshot =
        createBuildSnapshot({
            ...build,
            buildName: metadata.buildName,
            buildDescription: metadata.buildDescription,
            lane: metadata.lane
        });

    const hasChanges =
        savedSnapshot === null ||

        !areBuildSnapshotsEqual(
            draftSnapshot,
            savedSnapshot
        );

    const canSave =
        build.champion !== null &&
        (
            !isExistingBuild ||
            saveAsNewMode ||
            hasChanges
        );

    const hasUnavailableItems =
        build.items.some(
            equippedItem =>
                equippedItem.item.IsActive !== 1 ||
                equippedItem.item.IsSelectable !== 1 ||
                equippedItem.item.SummonersRift !== 1
        );

    const copyUnavailable =
        hasUnavailableItems &&
        (
            saveAsNewMode ||
            !isExistingBuild
        );

    // Update the local metadata draft
    function handleMetadataChange(
        updatedMetadata: BuildMetadata
    ) {

        if (
            savingRef.current ||
            committedRef.current
        ) {
            return;
        }

        setMetadata(updatedMetadata);

        setSaveError(null);
    }

    // Switch to saving an independent copy
    function enableSaveAsNew() {

        if (
            savingRef.current ||
            committedRef.current
        ) {
            return;
        }

        setSaveAsNewMode(true);

        setMetadata(previous => ({
            ...previous,

            buildName:
                createCopyName(previous.buildName)
        }));

        setSaveError(null);
    }

    // Return without modifying the editor
    function returnToEditor() {

        if (
            savingRef.current ||
            isSaveComplete
        ) {
            return;
        }

        clearPendingAction();

        Keyboard.dismiss();

        if (router.canGoBack()) {
            router.back();
        }
        else {
            router.replace("/");
        }
    }

    // Save the current build
    async function handleSave() {

        if (
            savingRef.current ||
            committedRef.current
        ) {
            return;
        }

        Keyboard.dismiss();

        setShowErrors(true);

        setSaveError(null);

        if (!build.champion) {

            setSaveError(
                "Select a champion before saving your build."
            );

            return;
        }

        if (!isValid) {

            setSaveError(
                "Correct the highlighted fields before saving."
            );

            return;
        }

        if (!canSave) {
            return;
        }

        if (copyUnavailable) {

            setSaveError(
                "Remove unavailable items before creating a new build."
            );

            return;
        }

        // Prevent duplicate submissions
        savingRef.current = true;

        setIsSaving(true);

        let result: BuildPersistenceResult;

        try {

            if (saveAsNewMode) {

                result = await saveBuildAsNew(
                    db,
                    build,
                    metadata
                );
            }
            else {

                result = await saveBuild(
                    db,
                    build,
                    metadata
                );
            }
        }
        catch (error) {

            console.error(
                "Failed to save build:",
                error
            );

            setSaveError(
                error instanceof Error
                    ? error.message
                    : String(error)
            );

            savingRef.current = false;

            setIsSaving(false);

            return;
        }

        // The database transaction has committed
        committedRef.current = true;

        try {

            loadBuild(result.build);
        }
        catch (error) {

            console.error(
                "Failed to synchronize the saved build:",
                error
            );

            setSaveError(
                `Build ${result.buildID} was saved, but the editor could not be updated. Return to the Saved tab and reload the build.`
            );

            savingRef.current = false;

            setIsSaving(false);

            clearPendingAction();

            return;
        }

        setSaveResult(result);

        savingRef.current = false;

        setIsSaving(false);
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
                    Loading build details...
                </Text>

            </View>
        );
    }

    // Handle initialization errors
    if (error || !version || !build.champion) {

        return (
            <View style={styles.centered}>

                <Card>

                    <Text style={styles.errorTitle}>
                        Unable to Load Build
                    </Text>

                    <Text style={styles.error}>
                        {error ??
                            (
                                !build.champion

                                    ? "Select a champion before saving."

                                    : "Data Dragon version is unavailable."
                            )}
                    </Text>

                    <BuildSaveActions
                        isExistingBuild={isExistingBuild}
                        onSave={handleSave}
                        onCancel={returnToEditor}
                        disabled={true}
                    />

                </Card>

            </View>
        );
    }

    const screenTitle =
        isSaveComplete

            ? "Build Saved"

            : isSaving

                ? "Saving Build..."

                : saveAsNewMode

                    ? "Save as New"

                    : isExistingBuild

                        ? "Edit Build Details"

                        : "Save Your Build";

    return (
        <View style={styles.container}>

            <Stack.Screen
                options={{
                    title: screenTitle,

                    headerBackVisible:
                        !isNavigationLocked,

                    gestureEnabled:
                        !isNavigationLocked
                }}
            />

            <ScrollView
                contentContainerStyle={styles.content}

                automaticallyAdjustKeyboardInsets={
                    Platform.OS === "ios"
                }

                keyboardShouldPersistTaps="handled"

                keyboardDismissMode={
                    Platform.OS === "ios"
                        ? "interactive"
                        : "on-drag"
                }

                showsVerticalScrollIndicator={false}
            >

                <View style={styles.header}>

                    <Text style={styles.title}>
                        {screenTitle}
                    </Text>

                    <Text style={styles.description}>

                        {saveAsNewMode

                            ? "Create a separate saved build without modifying the original."

                            : isExistingBuild

                                ? "Update the configuration and details of your saved build."

                                : "Enter a name and optional details for your build."}

                    </Text>

                </View>

                <BuildSaveSummary
                    champion={build.champion}
                    championLevel={build.championLevel}
                    items={build.items}
                    version={version}
                />

                <BuildMetadataForm
                    metadata={metadata}

                    onChange={handleMetadataChange}

                    nameError={
                        showErrors
                            ? nameError
                            : null
                    }

                    descriptionError={
                        showErrors
                            ? descriptionError
                            : null
                    }

                    disabled={
                        isNavigationLocked ||
                        committedRef.current
                    }
                />

                {isExistingBuild &&
                    !saveAsNewMode &&
                    !hasChanges &&
                    !isSaveComplete && (

                    <Card>

                        <Text style={styles.success}>
                            All changes saved
                        </Text>

                        <Text style={styles.description}>
                            Modify the build details to
                            enable Save Changes, or create
                            a separate copy.
                        </Text>

                    </Card>

                )}

                {hasUnavailableItems && (

                    <Card>

                        <Text style={styles.warningTitle}>
                            Unavailable Equipment
                        </Text>

                        <Text style={styles.warning}>

                            {copyUnavailable

                                ? "Remove unavailable items before saving this configuration as a new build."

                                : "Existing unavailable items may be retained when updating this build."}

                        </Text>

                    </Card>

                )}

                {saveError && (

                    <Card>

                        <Text style={styles.errorTitle}>

                            {committedRef.current

                                ? "Build Saved"

                                : "Unable to Save Build"}

                        </Text>

                        <Text style={styles.error}>
                            {saveError}
                        </Text>

                    </Card>

                )}

                <BuildSaveActions
                    isExistingBuild={isExistingBuild}

                    onSave={handleSave}

                    onCancel={returnToEditor}

                    onSaveAsNew={
                        enableSaveAsNew
                    }

                    saveAsNewMode={
                        saveAsNewMode
                    }

                    isSaving={
                        isNavigationLocked
                    }

                    disabled={
                        !canSave ||
                        copyUnavailable ||
                        committedRef.current
                    }

                    saveAsNewDisabled={
                        hasUnavailableItems ||
                        committedRef.current
                    }
                />

                {isSaving && (

                    <Text style={styles.note}>
                        Saving your build to the local
                        database. Please wait.
                    </Text>

                )}

                {isSaveComplete && (

                    <Text style={styles.success}>
                        Build saved successfully.
                    </Text>

                )}

                <Text style={styles.note}>
                    Builds are stored locally on this
                    device. Statistics are recalculated
                    using available champion and item data.
                </Text>

            </ScrollView>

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

    header: {
        gap: spacing.xs
    },

    title: {
        color: colors.primary,
        fontSize: fontSizes.xxl,
        fontWeight: "700"
    },

    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        lineHeight: 20
    },

    centered: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: spacing.lg,
        gap: spacing.md
    },

    errorTitle: {
        color: colors.error,
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },

    error: {
        color: colors.error,
        fontSize: fontSizes.md,
        lineHeight: 20
    },

    warningTitle: {
        color: colors.warning,
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },

    warning: {
        color: colors.warning,
        fontSize: fontSizes.md,
        lineHeight: 20
    },

    success: {
        color: colors.success,
        fontSize: fontSizes.md,
        fontWeight: "600",
        textAlign: "center"
    },

    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
