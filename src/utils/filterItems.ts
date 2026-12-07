import { ItemRecord } from "../types/ItemRecord";
import { ItemSortMode } from "../types/ItemSortMode";
import { ItemStatRecord } from "../types/ItemStatRecord";

export function filterItems(
    items: ItemRecord[],
    groupedStats: Map<number, ItemStatRecord[]>,
    searchTerm: string,
    selectedStatIDs: number[],
    sortMode: ItemSortMode
): ItemRecord[] {

    const normalizedSearch = searchTerm.trim().toLowerCase();

    // Filter items by name and selected statistics
    const filteredItems = items.filter(item => {
        const matchesName = item.ItemName
            .toLowerCase()
            .includes(normalizedSearch);

        const itemStats = groupedStats.get(item.ItemID) ?? [];

        const matchesStats = selectedStatIDs.every(statID =>
            itemStats.some(stat =>
                stat.StatID === statID &&
                stat.StatValue > 0
            )
        );

        return matchesName && matchesStats;
    });

    // Sort the filtered items
    filteredItems.sort((first, second) => {
        switch (sortMode) {
            case "costAscending":
                return (
                    (first.TotalCost ?? Infinity) -
                    (second.TotalCost ?? Infinity)
                ) || first.ItemName.localeCompare(second.ItemName);

            case "costDescending":
                return (
                    (second.TotalCost ?? -Infinity) -
                    (first.TotalCost ?? -Infinity)
                ) || first.ItemName.localeCompare(second.ItemName);

            default:
                return first.ItemName.localeCompare(second.ItemName);
        }
    });

    return filteredItems;
}