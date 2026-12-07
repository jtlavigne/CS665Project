import { AggregatedItemStat } from "../types/AggregatedItemStats";
import { EquippedItem } from "../types/EquippedItem";
import { combineStatValues } from "./statStacking";

// Aggregate stats from equipped items
export function aggregateItemStats(
    items: EquippedItem[]
): AggregatedItemStat[] {

    const aggregatedStats = new Map<string, AggregatedItemStat>();

    // Iterate through equipped items
    for (const equippedItem of items) {

        // Iterate through item stats
        for (const stat of equippedItem.stats) {

            // Validate item stat values
            if (!Number.isFinite(stat.StatValue)) {
                throw new Error(
                    `Invalid stat value for ${equippedItem.item.ItemName}.`
                );
            }

            if (
                stat.ModifierType !== "Flat" &&
                stat.ModifierType !== "Percent" &&
                stat.ModifierType !== "Multiplier"
            ) {
                throw new Error(
                    `Invalid modifier type: ${stat.ModifierType}.`
                );
            }

            const key = `${stat.StatID}-${stat.ModifierType}`;

            const existingStat = aggregatedStats.get(key);

            if (existingStat) {
                existingStat.statValue = combineStatValues(
                    stat.StatID,
                    stat.ModifierType,
                    existingStat.statValue,
                    stat.StatValue
                );
            }
            else {
                aggregatedStats.set(key, {
                    statID: stat.StatID,
                    statName: stat.StatName,
                    modifierType: stat.ModifierType,
                    statValue: stat.StatValue
                });
            }
        }
    }

    // Return aggregated stats sorted by stat ID and modifier type
    return Array.from(aggregatedStats.values()).sort(
        (a, b) =>
            a.statID - b.statID ||
            a.modifierType.localeCompare(b.modifierType)
    );
}