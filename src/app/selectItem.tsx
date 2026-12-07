import {
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";

import {
    useLocalSearchParams,
    useRouter
} from "expo-router";

import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View,
    useWindowDimensions
} from "react-native";

import Screen from "../components/common/Screen";
import SearchBar from "../components/common/SearchBar";

import CurrentEquipment from "../components/build/CurrentEquipment";
import SelectableItemCard from "../components/build/SelectableItemCard";

import ItemBrowserControls from "../components/item/ItemBrowserControls";
import ItemStatFilter from "../components/item/ItemStatFilter";

import { useBuildEditor } from "../context/BuildEditorContext";
import { useDatabase } from "../database/databaseContext";

import {
    getAllStats,
    getAvailableItems,
    getDataVersion,
    getStatsByItemIDs
} from "../database/databaseQueries";

import { ItemRecord } from "../types/ItemRecord";
import { ItemSortMode } from "../types/ItemSortMode";
import { ItemStatRecord } from "../types/ItemStatRecord";
import { ItemViewMode } from "../types/ItemViewMode";
import { StatRecord } from "../types/StatRecord";

import { filterItems } from "../utils/filterItems";
import { groupItemStats } from "../utils/groupItemStats";

import {
    colors,
    fontSizes,
    imageSizes,
    spacing
} from "../theme/theme";

export default function SelectItem() {
    const db = useDatabase();
    const router = useRouter();

    const { slot } = useLocalSearchParams<{
        slot: string;
    }>();

    const { width } = useWindowDimensions();

    const {
        build,
        setItem
    } = useBuildEditor();

    const itemSlot = Number(slot);

    const isValidSlot =
        Number.isInteger(itemSlot) &&
        itemSlot >= 1 &&
        itemSlot <= 6;

    const [items, setItems] =
        useState<ItemRecord[]>([]);

    const [stats, setStats] =
        useState<StatRecord[]>([]);

    const [groupedStats, setGroupedStats] =
        useState<Map<number, ItemStatRecord[]>>(
            new Map()
        );

    const [version, setVersion] =
        useState<string | null>(null);

    const [searchTerm, setSearchTerm] =
        useState("");

    const [selectedStatIDs, setSelectedStatIDs] =
        useState<number[]>([]);

    const [viewMode, setViewMode] =
        useState<ItemViewMode>("list");

    const [sortMode, setSortMode] =
        useState<ItemSortMode>("name");

    const [isLoading, setIsLoading] =
        useState(true);

    const [isSelecting, setIsSelecting] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [selectionError, setSelectionError] =
        useState<string | null>(null);

    const selectingRef = useRef(false);

    const currentItem = build.items.find(
        item => item.itemSlot === itemSlot
    ) ?? null;

    const isGrid = viewMode === "grid";

    const columnCount = isGrid ? 3 : 1;

    const cardWidth = (
        width -
        spacing.lg * 2 -
        spacing.sm * (columnCount - 1)
    ) / columnCount;

    const itemImageSize = isGrid
        ? Math.max(
            24,
            Math.floor(
                cardWidth - spacing.sm * 2 - 4
            )
        )
        : imageSizes.item;

    // Retrieve available items and statistics
    useEffect(() => {
        let isActive = true;

        async function loadData() {
            if (!isValidSlot) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setError(null);

            try {
                const storedVersion =
                    await getDataVersion(
                        db,
                        "DataDragon"
                    );

                if (storedVersion === null) {
                    throw new Error(
                        "Data Dragon version not found."
                    );
                }

                const availableItems =
                    await getAvailableItems(db);

                const statDefinitions =
                    await getAllStats(db);

                const itemIDs = availableItems.map(
                    item => item.ItemID
                );

                const itemStats =
                    await getStatsByItemIDs(
                        db,
                        itemIDs
                    );

                const groupedItemStats =
                    groupItemStats(itemStats);

                if (isActive) {
                    setVersion(storedVersion);
                    setItems(availableItems);
                    setStats(statDefinitions);
                    setGroupedStats(groupedItemStats);
                }

                console.log(
                    "Item selector initialized:",
                    availableItems.length,
                    "items"
                );

                console.log(
                    "Item statistics loaded:",
                    itemStats.length
                );
            }
            catch (error) {
                console.error(
                    "Item selector loading failed:",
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

        loadData();

        return () => {
            isActive = false;
        };
    }, [db, isValidSlot]);

    // Filter and sort available items
    const filteredItems = useMemo(() => {
        return filterItems(
            items,
            groupedStats,
            searchTerm,
            selectedStatIDs,
            sortMode
        );
    }, [
        items,
        groupedStats,
        searchTerm,
        selectedStatIDs,
        sortMode
    ]);

    // Equip or replace an item
    function selectItem(item: ItemRecord): void {
        if (
            !isValidSlot ||
            selectingRef.current ||
            isLoading
        ) {
            return;
        }

        setSelectionError(null);

        if (
            item.IsActive !== 1 ||
            item.IsSelectable !== 1 ||
            item.SummonersRift !== 1
        ) {
            setSelectionError(
                "This item is not available."
            );

            return;
        }

        selectingRef.current = true;
        setIsSelecting(true);

        try {
            // Selecting the same item requires no change
            if (
                currentItem?.item.ItemID === item.ItemID
            ) {
                router.back();
                return;
            }

            const itemStats =
                groupedStats.get(item.ItemID) ?? [];

            setItem({
                itemSlot: itemSlot,
                item: item,
                stats: itemStats
            });

            console.log(
                "Item equipped:",
                item.ItemName,
                "Slot:",
                itemSlot
            );

            router.back();
        }
        catch (error) {
            console.error(
                "Item selection failed:",
                error
            );

            setSelectionError(String(error));

            selectingRef.current = false;
            setIsSelecting(false);
        }
    }

    if (!isValidSlot) {
        return (
            <View style={styles.centered}>
                <Text style={styles.error}>
                    Invalid equipment slot.
                </Text>

                <Text style={styles.description}>
                    Return to the Build Editor and
                    select an equipment slot.
                </Text>
            </View>
        );
    }

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.description}>
                    Loading available items...
                </Text>
            </View>
        );
    }

    if (error !== null || version === null) {
        return (
            <View style={styles.centered}>
                <Text style={styles.error}>
                    {error ??
                        "Item data is unavailable."}
                </Text>
            </View>
        );
    }

    return (
        <Screen>
            <CurrentEquipment
                itemSlot={itemSlot}
                equippedItem={currentItem}
                version={version}
            />

            <SearchBar
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholder="Search items..."
            />

            <ItemBrowserControls
                viewMode={viewMode}
                sortMode={sortMode}
                onViewModeChange={setViewMode}
                onSortModeChange={setSortMode}
            />

            {selectionError !== null && (
                <Text style={styles.error}>
                    {selectionError}
                </Text>
            )}

            <FlatList
                key={viewMode}
                data={filteredItems}
                numColumns={columnCount}
                keyExtractor={item =>
                    String(item.ItemID)
                }
                columnWrapperStyle={
                    isGrid
                        ? styles.row
                        : undefined
                }
                contentContainerStyle={styles.list}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                initialNumToRender={18}
                maxToRenderPerBatch={18}
                windowSize={5}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        <ItemStatFilter
                            stats={stats}
                            selectedStatIDs={
                                selectedStatIDs
                            }
                            onChange={
                                setSelectedStatIDs
                            }
                        />

                        <Text style={styles.count}>
                            {filteredItems.length} of {
                                items.length
                            } items
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={
                        isGrid
                            ? { width: cardWidth }
                            : undefined
                    }>
                        <SelectableItemCard
                            item={item}
                            stats={
                                groupedStats.get(
                                    item.ItemID
                                ) ?? []
                            }
                            version={version}
                            viewMode={viewMode}
                            imageSize={itemImageSize}
                            isEquipped={
                                currentItem?.item.ItemID
                                    === item.ItemID
                            }
                            disabled={isSelecting}
                            onSelect={selectItem}
                        />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={styles.description}>
                            No items match your search
                            or selected filters.
                        </Text>
                    </View>
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.lg,
        gap: spacing.md,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        textAlign: "center",
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
    },
    row: {
        gap: spacing.sm,
    },
    list: {
        gap: spacing.sm,
        paddingBottom: spacing.xxl,
    },
    listHeader: {
        gap: spacing.sm,
        paddingBottom: spacing.xs,
    },
    count: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    empty: {
        padding: spacing.xl,
        alignItems: "center",
    },
});