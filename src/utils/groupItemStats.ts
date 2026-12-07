import { ItemStatRecord } from "../types/ItemStatRecord";

export function groupItemStats(
    stats: ItemStatRecord[]
): Map<number, ItemStatRecord[]> {

    const groupedStats = new Map<number, ItemStatRecord[]>();

    for (const stat of stats) {
        const existingStats = groupedStats.get(stat.ItemID);

        if (existingStats !== undefined) {
            existingStats.push(stat);
        }
        else {
            groupedStats.set(stat.ItemID, [stat]);
        }
    }

    return groupedStats;
}