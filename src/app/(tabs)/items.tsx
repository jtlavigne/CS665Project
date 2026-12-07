import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View,
    useWindowDimensions
} from "react-native";

import Screen from "../../components/common/Screen";
import SearchBar from "../../components/common/SearchBar";
import ItemBrowserControls from "../../components/item/ItemBrowserControls";
import ItemCard from "../../components/item/ItemCard";
import ItemStatFilter from "../../components/item/ItemStatFilter";

import { useDatabase } from "../../database/databaseContext";

import {
    getAllStats,
    getAvailableItems,
    getDataVersion,
    getStatsByItemIDs
} from "../../database/databaseQueries";

import { ItemRecord } from "../../types/ItemRecord";
import { ItemSortMode } from "../../types/ItemSortMode";
import { ItemStatRecord } from "../../types/ItemStatRecord";
import { ItemViewMode } from "../../types/ItemViewMode";
import { StatRecord } from "../../types/StatRecord";

import { filterItems } from "../../utils/filterItems";
import { groupItemStats } from "../../utils/groupItemStats";

import {
    colors,
    fontSizes,
    imageSizes,
    spacing
} from "../../theme/theme";

export default function Items() {
    const db = useDatabase();
    const router = useRouter();

    const { width } = useWindowDimensions();

    const [items, setItems] = useState<ItemRecord[]>([]);

    const [stats, setStats] = useState<StatRecord[]>([]);

    const [groupedStats, setGroupedStats] = useState<
        Map<number, ItemStatRecord[]>
    >(new Map());

    const [version, setVersion] =
        useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState("");

    const [selectedStatIDs, setSelectedStatIDs] =
        useState<number[]>([]);

    const [viewMode, setViewMode] =
        useState<ItemViewMode>("list");

    const [sortMode, setSortMode] =
        useState<ItemSortMode>("name");

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const isGrid = viewMode === "grid";

    const columnCount = isGrid ? 3 : 1;

    const cardWidth = (
        width -
        spacing.lg * 2 -
        spacing.sm * (columnCount - 1)
    ) / columnCount;

    const itemImageSize = isGrid
        ? Math.floor(cardWidth - spacing.sm * 2 - 2)
        : imageSizes.item;

    // Retrieve item data
    useEffect(() => {
        async function loadItems() {
            try {
                const storedVersion = await getDataVersion(
                    db,
                    "DataDragon"
                );

                if (storedVersion === null) {
                    throw new Error(
                        "Data Dragon version not found."
                    );
                }

                const itemRecords = await getAvailableItems(db);

                const statRecords = await getAllStats(db);

                const itemIDs = itemRecords.map(
                    item => item.ItemID
                );

                const itemStatRecords = await getStatsByItemIDs(
                    db,
                    itemIDs
                );

                const groupedItemStats =
                    groupItemStats(itemStatRecords);

                setVersion(storedVersion);
                setItems(itemRecords);
                setStats(statRecords);
                setGroupedStats(groupedItemStats);

                console.log("Items loaded:", itemRecords.length);

                console.log(
                    "Stat definitions loaded:",
                    statRecords.length
                );

                console.log(
                    "Item stat records loaded:",
                    itemStatRecords.length
                );

                console.log(
                    "Items with stats:",
                    groupedItemStats.size
                );
            }
            catch (error) {
                console.error("Item loading failed:", error);
                setError(String(error));
            }
            finally {
                setIsLoading(false);
            }
        }

        loadItems();
    }, [db]);

    // Filter and sort items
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

    // Handle item selection
    function selectItem(item: ItemRecord): void {
        console.log(
            "Item selected:",
            item.ItemID,
            item.ItemName
        );

        router.push({
            pathname: "/item/[id]",
            params: {
                id: String(item.ItemID)
            }
        });
    }

    if (isLoading) {
        return (
            <Screen>
                <View style={styles.centered}>
                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />

                    <Text style={styles.description}>
                        Loading items...
                    </Text>
                </View>
            </Screen>
        );
    }

    if (error !== null || version === null) {
        return (
            <Screen>
                <Text style={styles.error}>
                    {error ?? "Data version unavailable."}
                </Text>
            </Screen>
        );
    }

    return (
        <Screen>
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

            <FlatList
                key={viewMode}
                data={filteredItems}
                numColumns={columnCount}
                keyExtractor={item => String(item.ItemID)}
                columnWrapperStyle={
                    isGrid ? styles.row : undefined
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
                            selectedStatIDs={selectedStatIDs}
                            onChange={setSelectedStatIDs}
                        />

                        <Text style={styles.description}>
                            {filteredItems.length} of{" "}
                            {items.length} items
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={
                        isGrid ? { width: cardWidth } : undefined
                    }>
                        <ItemCard
                            item={item}
                            stats={
                                groupedStats.get(item.ItemID) ?? []
                            }
                            version={version}
                            viewMode={viewMode}
                            imageSize={itemImageSize}
                            onPress={selectItem}
                        />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.centered}>
                        <Text style={styles.emptyTitle}>
                            No items found
                        </Text>

                        <Text style={styles.description}>
                            Try changing your search or filters.
                        </Text>
                    </View>
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    row: {
        gap: spacing.sm,
    },
    list: {
        gap: spacing.sm,
        paddingBottom: spacing.lg,
    },
    listHeader: {
        gap: spacing.md,
        marginBottom: spacing.xs,
    },
    centered: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.md,
        padding: spacing.lg,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
    },
    emptyTitle: {
        color: colors.text,
        fontSize: fontSizes.xl,
        fontWeight: "bold",
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
    },
});