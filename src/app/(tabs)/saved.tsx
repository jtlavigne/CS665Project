
import {
    useCallback,
    useMemo,
    useRef,
    useState
} from "react";

import {
    useFocusEffect,
    useRouter
} from "expo-router";

import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Card from "../../components/common/Card";
import SearchBar from "../../components/common/SearchBar";

import ChampionImage from "../../components/champion/ChampionImage";
import ItemImage from "../../components/item/ItemImage";

import UnsavedChangesDialog from "../../components/build/UnsavedChangesDialog";

import { useBuildEditor } from "../../context/BuildEditorContext";
import { useDatabase } from "../../database/databaseContext";

import {
    deleteBuild,
    getAllBuilds,
    getBuildDetails,
    getDataVersion
} from "../../database/databaseQueries";

import {
    saveBuildAsNew
} from "../../services/builds/buildPersistence";

import { BuildDetails } from "../../types/BuildDetails";
import { BuildEditorState } from "../../types/BuildEditorState";
import { BuildLane } from "../../types/BuildMetadata";

import {
    buildLanes,
    maximumBuildNameLength
} from "../../constants/buildMetadataRules";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

type BuildSortMode =
    "recent" |
    "oldest" |
    "name" |
    "champion" |
    "cost";

const sortOptions: {
    value: BuildSortMode;
    label: string;
}[] = [
    { value: "recent", label: "Recently Modified" },
    { value: "oldest", label: "Oldest" },
    { value: "name", label: "Name" },
    { value: "champion", label: "Champion" },
    { value: "cost", label: "Total Cost" }
];

// Convert database records into editor state
function createEditorState(
    details: BuildDetails
): BuildEditorState {

    return {
        buildID: details.build.BuildID,
        buildName: details.build.BuildName,
        buildDescription:
            details.build.BuildDescription ?? "",
        lane: details.build.Lane,
        champion: details.champion,
        championLevel: details.build.ChampionLevel,
        items: details.items
    };
}

// Calculate the total equipment cost
function getBuildCost(details: BuildDetails): number {

    return details.items.reduce(
        (total, equippedItem) =>
            total + (equippedItem.item.TotalCost ?? 0),
        0
    );
}

// Determine whether a build contains unavailable equipment
function hasUnavailableEquipment(
    details: BuildDetails
): boolean {

    return details.items.some(
        equippedItem =>
            equippedItem.item.IsActive !== 1 ||
            equippedItem.item.IsSelectable !== 1 ||
            equippedItem.item.SummonersRift !== 1
    );
}

export default function Saved() {

    const db = useDatabase();

    const router = useRouter();

    const {
        build,
        hasUnsavedChanges,
        loadBuild,
        setPendingAction,
        clearPendingAction
    } = useBuildEditor();

    const [builds, setBuilds] =
        useState<BuildDetails[]>([]);

    const [version, setVersion] =
        useState<string | null>(null);

    const [searchTerm, setSearchTerm] =
        useState("");

    const [selectedLane, setSelectedLane] =
        useState<BuildLane | "All" | "None">("All");

    const [sortMode, setSortMode] =
        useState<BuildSortMode>("recent");

    const [showSortOptions, setShowSortOptions] =
        useState(false);

    const [isLoading, setIsLoading] =
        useState(true);

    const [isWorking, setIsWorking] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [pendingBuildID, setPendingBuildID] =
        useState<number | null>(null);

    const [deleteTarget, setDeleteTarget] =
        useState<BuildDetails | null>(null);

    const workingRef = useRef(false);

    const refreshIDRef = useRef(0);

    // Retrieve all saved builds and equipment
    const refreshBuilds = useCallback(async () => {

        const refreshID = ++refreshIDRef.current;

        setIsLoading(true);

        setError(null);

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

            const records =
                await getAllBuilds(db);

            const results: BuildDetails[] = [];

            for (const record of records) {

                const details =
                    await getBuildDetails(
                        db,
                        record.BuildID
                    );

                if (details) {
                    results.push(details);
                }
            }

            if (refreshID === refreshIDRef.current) {

                setVersion(currentVersion);

                setBuilds(results);
            }
        }
        catch (error) {

            if (refreshID === refreshIDRef.current) {
                setError(String(error));
            }
        }
        finally {

            if (refreshID === refreshIDRef.current) {
                setIsLoading(false);
            }
        }

    }, [db]);

    // Refresh whenever the Saved tab receives focus
    useFocusEffect(
        useCallback(() => {

            void refreshBuilds();

            return () => {
                refreshIDRef.current++;
            };

        }, [refreshBuilds])
    );

    // Search, filter, and sort saved builds
    const filteredBuilds = useMemo(() => {

        const normalizedSearch =
            searchTerm.trim().toLowerCase();

        const results = builds.filter(details => {

            const searchableText = [
                details.build.BuildName,
                details.build.BuildDescription ?? "",
                details.champion.ChampionName,
                details.build.Lane ?? ""
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(normalizedSearch);

            const matchesLane =
                selectedLane === "All" ||

                (
                    selectedLane === "None"
                        ? details.build.Lane === null
                        : details.build.Lane === selectedLane
                );

            return matchesSearch && matchesLane;
        });

        results.sort((first, second) => {

            switch (sortMode) {

                case "name":
                    return first.build.BuildName.localeCompare(
                        second.build.BuildName
                    );

                case "champion":
                    return first.champion.ChampionName.localeCompare(
                        second.champion.ChampionName
                    );

                case "cost":
                    return getBuildCost(second) -
                        getBuildCost(first);

                case "oldest":
                    return first.build.DateCreated.localeCompare(
                        second.build.DateCreated
                    ) ||
                    first.build.BuildID -
                        second.build.BuildID;

                case "recent":
                default:
                    return second.build.DateModified.localeCompare(
                        first.build.DateModified
                    ) ||
                    second.build.BuildID -
                        first.build.BuildID;
            }
        });

        return results;

    }, [builds, searchTerm, selectedLane, sortMode]);

    // Retrieve the latest version of a saved build
    async function loadSavedBuild(
        buildID: number
    ): Promise<void> {

        const details =
            await getBuildDetails(db, buildID);

        if (!details) {
            throw new Error(
                "This saved build no longer exists."
            );
        }

        loadBuild(createEditorState(details));
    }

    // Open a build directly
    async function openSavedBuild(buildID: number) {

        if (workingRef.current) {
            return;
        }

        workingRef.current = true;

        setIsWorking(true);

        setError(null);

        try {

            await loadSavedBuild(buildID);

            router.navigate("/");
        }
        catch (error) {

            setError(String(error));
        }
        finally {

            workingRef.current = false;

            setIsWorking(false);
        }
    }

    // Confirm replacing the current editor
    function requestOpenBuild(buildID: number) {

        if (workingRef.current) {
            return;
        }

        if (build.buildID === buildID) {

            router.navigate("/");

            return;
        }

        if (hasUnsavedChanges) {

            setPendingBuildID(buildID);

            return;
        }

        void openSavedBuild(buildID);
    }

    // Save the current build before opening another
    function saveBeforeOpening() {

        if (
            pendingBuildID === null ||
            !build.champion
        ) {
            return;
        }

        const targetBuildID = pendingBuildID;

        setPendingBuildID(null);

        setPendingAction(async () => {

            await loadSavedBuild(targetBuildID);

        });

        router.push({
            pathname: "/saveBuild",
            params: {
                returnTo: "build"
            }
        });
    }

    // Discard changes and open the requested build
    function discardBeforeOpening() {

        if (pendingBuildID === null) {
            return;
        }

        const targetBuildID = pendingBuildID;

        setPendingBuildID(null);

        clearPendingAction();

        void openSavedBuild(targetBuildID);
    }

    // Cancel replacing the editor
    function cancelOpening() {

        setPendingBuildID(null);

        clearPendingAction();
    }

    // Duplicate a saved build without replacing the editor
    async function duplicateBuild(details: BuildDetails) {

        if (workingRef.current) {
            return;
        }

        if (hasUnavailableEquipment(details)) {

            setError(
                "This build contains unavailable equipment and cannot be duplicated."
            );

            return;
        }

        workingRef.current = true;

        setIsWorking(true);

        setError(null);

        try {

            const currentDetails =
                await getBuildDetails(
                    db,
                    details.build.BuildID
                );

            if (!currentDetails) {
                throw new Error(
                    "This build no longer exists."
                );
            }

            const editorBuild =
                createEditorState(currentDetails);

            const suffix = " (Copy)";

            const copyName =
                editorBuild.buildName.slice(
                    0,
                    maximumBuildNameLength - suffix.length
                ).trimEnd() + suffix;

            const lane =
                buildLanes.find(
                    lane => lane === editorBuild.lane
                ) ?? null;

            await saveBuildAsNew(
                db,
                editorBuild,
                {
                    buildName: copyName,
                    buildDescription:
                        editorBuild.buildDescription,
                    lane: lane
                }
            );

            await refreshBuilds();
        }
        catch (error) {

            setError(String(error));
        }
        finally {

            workingRef.current = false;

            setIsWorking(false);
        }
    }

    // Request deletion of a saved build
    function requestDeleteBuild(details: BuildDetails) {

        if (!workingRef.current) {
            setDeleteTarget(details);
        }
    }

    // Delete the saved record
    async function confirmDeleteBuild() {

        if (
            !deleteTarget ||
            workingRef.current
        ) {
            return;
        }

        const buildID =
            deleteTarget.build.BuildID;

        setDeleteTarget(null);

        workingRef.current = true;

        setIsWorking(true);

        setError(null);

        try {

            await deleteBuild(db, buildID);

            // Preserve the current configuration if its
            // saved database record was deleted
            if (build.buildID === buildID) {

                loadBuild({
                    ...build,
                    buildID: null
                });
            }

            await refreshBuilds();
        }
        catch (error) {

            setError(String(error));
        }
        finally {

            workingRef.current = false;

            setIsWorking(false);
        }
    }

    // Display a saved build
    function renderBuild({
        item: details
    }: {
        item: BuildDetails;
    }) {

        const record = details.build;

        const isCurrentBuild =
            build.buildID === record.BuildID;

        const unavailable =
            hasUnavailableEquipment(details);

        return (
            <Card>

                <Pressable
                    disabled={isWorking}
                    onPress={() =>
                        requestOpenBuild(record.BuildID)
                    }
                    style={styles.buildHeader}
                >

                    <ChampionImage
                        champion={details.champion}
                        version={version ?? ""}
                        size={64}
                    />

                    <View style={styles.buildInformation}>

                        <Text
                            style={styles.buildName}
                            numberOfLines={2}
                        >
                            {record.BuildName}
                        </Text>

                        <Text style={styles.championName}>
                            {details.champion.ChampionName}
                        </Text>

                        <Text style={styles.description}>
                            Level {record.ChampionLevel}
                            {" · "}
                            {record.Lane ?? "No lane"}
                        </Text>

                    </View>

                    <Ionicons
                        name="chevron-forward"
                        size={22}
                        color={colors.primary}
                    />

                </Pressable>

                {isCurrentBuild && (

                    <Text style={
                        hasUnsavedChanges
                            ? styles.warning
                            : styles.currentBuild
                    }>
                        {hasUnsavedChanges
                            ? "Currently editing · Unsaved changes"
                            : "Currently loaded"}
                    </Text>

                )}

                {record.BuildDescription && (

                    <Text
                        style={styles.description}
                        numberOfLines={3}
                    >
                        {record.BuildDescription}
                    </Text>

                )}

                {/* Equipment preview */}
                <View style={styles.equipmentRow}>

                    {Array.from(
                        { length: 6 },
                        (_, index) => {

                            const itemSlot = index + 1;

                            const equippedItem =
                                details.items.find(
                                    item =>
                                        item.itemSlot === itemSlot
                                );

                            return (
                                <View
                                    key={itemSlot}
                                    style={styles.equipmentSlot}
                                >

                                    {equippedItem ? (

                                        <ItemImage
                                            item={equippedItem.item}
                                            version={version ?? ""}
                                            size={36}
                                        />

                                    ) : (

                                        <Ionicons
                                            name="add"
                                            size={18}
                                            color={colors.textMuted}
                                        />

                                    )}

                                </View>
                            );
                        }
                    )}

                </View>

                <View style={styles.summaryRow}>

                    <Text style={styles.description}>
                        {details.items.length}/6 items
                    </Text>

                    <Text style={styles.gold}>
                        {getBuildCost(details).toLocaleString()}
                        {" gold"}
                    </Text>

                </View>

                {unavailable && (

                    <Text style={styles.warning}>
                        Contains unavailable equipment
                    </Text>

                )}

                <Text style={styles.date}>
                    Modified: {record.DateModified}
                </Text>

                {/* Saved build actions */}
                <View style={styles.actionRow}>

                    <Pressable
                        disabled={isWorking}
                        onPress={() =>
                            requestOpenBuild(record.BuildID)
                        }
                        style={[
                            styles.actionButton,
                            styles.openButton
                        ]}
                    >

                        <Ionicons
                            name="create-outline"
                            size={18}
                            color={colors.background}
                        />

                        <Text style={styles.openText}>
                            Open
                        </Text>

                    </Pressable>

                    <Pressable
                        disabled={isWorking || unavailable}
                        onPress={() =>
                            void duplicateBuild(details)
                        }
                        style={[
                            styles.actionButton,
                            (isWorking || unavailable) &&
                                styles.disabled
                        ]}
                    >

                        <Ionicons
                            name="copy-outline"
                            size={18}
                            color={colors.primary}
                        />

                        <Text style={styles.actionText}>
                            Copy
                        </Text>

                    </Pressable>

                    <Pressable
                        disabled={isWorking}
                        onPress={() =>
                            requestDeleteBuild(details)
                        }
                        style={styles.actionButton}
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

    return (
        <View style={styles.container}>

            <View style={styles.header}>

                <Text style={styles.title}>
                    Saved Builds
                </Text>

                <Text style={styles.description}>
                    {builds.length} saved builds
                </Text>

                <SearchBar
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                    placeholder="Search saved builds..."
                />

                {/* Lane filtering */}
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterRow}
                >

                    {(
                        ["All", ...buildLanes, "None"] as
                            (BuildLane | "All" | "None")[]
                    ).map(lane => (

                        <Pressable
                            key={lane}
                            onPress={() =>
                                setSelectedLane(lane)
                            }
                            style={[
                                styles.filterButton,
                                selectedLane === lane &&
                                    styles.selectedFilter
                            ]}
                        >

                            <Text style={[
                                styles.filterText,
                                selectedLane === lane &&
                                    styles.selectedFilterText
                            ]}>
                                {lane}
                            </Text>

                        </Pressable>

                    ))}

                </ScrollView>

                {/* Build sorting */}
                <Pressable
                    onPress={() =>
                        setShowSortOptions(
                            previous => !previous
                        )
                    }
                    style={styles.sortButton}
                >

                    <Ionicons
                        name="swap-vertical-outline"
                        size={20}
                        color={colors.primary}
                    />

                    <Text style={styles.actionText}>
                        {sortOptions.find(
                            option =>
                                option.value === sortMode
                        )?.label}
                    </Text>

                    <Ionicons
                        name={
                            showSortOptions
                                ? "chevron-up"
                                : "chevron-down"
                        }
                        size={18}
                        color={colors.textSecondary}
                    />

                </Pressable>

                {showSortOptions && (

                    <Card>

                        {sortOptions.map(option => (

                            <Pressable
                                key={option.value}
                                onPress={() => {

                                    setSortMode(option.value);

                                    setShowSortOptions(false);
                                }}
                                style={styles.sortOption}
                            >

                                <Text style={styles.actionText}>
                                    {option.label}
                                </Text>

                                {sortMode === option.value && (

                                    <Ionicons
                                        name="checkmark"
                                        size={20}
                                        color={colors.primary}
                                    />

                                )}

                            </Pressable>

                        ))}

                    </Card>

                )}

                {error && (

                    <Card>

                        <Text style={styles.error}>
                            {error}
                        </Text>

                        <Pressable
                            onPress={() => setError(null)}
                        >
                            <Text style={styles.actionText}>
                                Dismiss
                            </Text>
                        </Pressable>

                    </Card>

                )}

                <Text style={styles.description}>
                    Showing {filteredBuilds.length} of
                    {" "}{builds.length} builds
                </Text>

            </View>

            {isLoading && builds.length === 0 ? (

                <View style={styles.centered}>

                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />

                    <Text style={styles.description}>
                        Loading saved builds...
                    </Text>

                </View>

            ) : (

                <FlatList<BuildDetails>
                    data={filteredBuilds}

                    keyExtractor={details =>
                        String(details.build.BuildID)
                    }

                    renderItem={renderBuild}

                    contentContainerStyle={styles.list}

                    showsVerticalScrollIndicator={false}

                    refreshing={isLoading}

                    onRefresh={() =>
                        void refreshBuilds()
                    }

                    ListEmptyComponent={
                        !error ? (

                            <Card>

                                <Text style={styles.buildName}>
                                    {builds.length === 0
                                        ? "No Saved Builds"
                                        : "No Matching Builds"}
                                </Text>

                                <Text style={styles.description}>
                                    {builds.length === 0
                                        ? "Create and save a build using the Build tab."
                                        : "Try changing your search or lane filter."}
                                </Text>

                                {builds.length === 0 && (

                                    <Pressable
                                        onPress={() =>
                                            router.navigate("/")
                                        }
                                        style={styles.openButton}
                                    >

                                        <Text style={styles.openText}>
                                            Go to Build Editor
                                        </Text>

                                    </Pressable>

                                )}

                            </Card>

                        ) : undefined
                    }
                />

            )}

            {/* Unsaved changes confirmation */}
            <UnsavedChangesDialog
                visible={pendingBuildID !== null}
                canSave={build.champion !== null}
                onSave={saveBeforeOpening}
                onDiscard={discardBeforeOpening}
                onCancel={cancelOpening}
            />

            {/* Delete confirmation */}
            <Modal
                visible={deleteTarget !== null}
                transparent={true}
                animationType="fade"
                onRequestClose={() =>
                    setDeleteTarget(null)
                }
            >

                <View style={styles.modalOverlay}>

                    <View style={styles.modalContent}>

                        <Ionicons
                            name="trash-outline"
                            size={36}
                            color={colors.error}
                        />

                        <Text style={styles.title}>
                            Delete Build
                        </Text>

                        <Text style={styles.description}>
                            Permanently delete "
                            {deleteTarget?.build.BuildName}"?
                        </Text>

                        {deleteTarget?.build.BuildID ===
                            build.buildID && (

                            <Text style={styles.warning}>
                                The current editor configuration
                                will remain available as an
                                unsaved build.
                            </Text>

                        )}

                        <Pressable
                            onPress={() =>
                                void confirmDeleteBuild()
                            }
                            style={styles.deleteButton}
                        >

                            <Text style={styles.deleteText}>
                                Delete Build
                            </Text>

                        </Pressable>

                        <Pressable
                            onPress={() =>
                                setDeleteTarget(null)
                            }
                            style={styles.actionButton}
                        >

                            <Text style={styles.actionText}>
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
    header: {
        padding: spacing.lg,
        gap: spacing.sm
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
    list: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.md
    },
    centered: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.md
    },
    filterRow: {
        gap: spacing.sm
    },
    filterButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface
    },
    selectedFilter: {
        backgroundColor: colors.primary,
        borderColor: colors.primary
    },
    filterText: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },
    selectedFilterText: {
        color: colors.background
    },
    sortButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        padding: spacing.md
    },
    sortOption: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: spacing.sm
    },
    buildHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md
    },
    buildInformation: {
        flex: 1,
        gap: spacing.xs
    },
    buildName: {
        color: colors.text,
        fontSize: fontSizes.xl,
        fontWeight: "700"
    },
    championName: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    equipmentRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: spacing.sm
    },
    equipmentSlot: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.sm
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    gold: {
        color: colors.gold,
        fontSize: fontSizes.md,
        fontWeight: "700"
    },
    currentBuild: {
        color: colors.success,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },
    warning: {
        color: colors.warning,
        fontSize: fontSizes.sm
    },
    date: {
        color: colors.textMuted,
        fontSize: fontSizes.xs
    },
    actionRow: {
        flexDirection: "row",
        gap: spacing.sm
    },
    actionButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        padding: spacing.sm,
        minHeight: 42,
        gap: spacing.xs
    },
    actionText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    openButton: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        borderRadius: borderRadius.md,
        padding: spacing.sm,
        alignItems: "center",
        justifyContent: "center"
    },
    openText: {
        color: colors.background,
        fontSize: fontSizes.md,
        fontWeight: "700"
    },
    deleteText: {
        color: colors.error,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    deleteButton: {
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: colors.error,
        borderRadius: borderRadius.md,
        padding: spacing.md
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md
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
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        gap: spacing.md
    }
});
