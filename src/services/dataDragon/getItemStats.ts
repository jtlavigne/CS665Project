import { Item } from "../../types/Item";
import { ItemStat } from "../../types/ItemStat";
import { parseItemStats } from "./parseItemStats";
import { statMapping } from "./statMapping";

// Current item stat parser version
export const itemStatParserVersion = "1.1.0";

// Combine structured and parsed item stats
export function getItemStats(item: Item): ItemStat[] {
    const itemStats = new Map<string, ItemStat>();

    // Map structured item stats
    for (const [statName, statValue] of Object.entries(item.stats)) {
        const mapping = statMapping[statName];

        if (!mapping || statValue === 0) {
            continue;
        }

        const key = `${mapping.statID}-${mapping.modifierType}`;

        itemStats.set(key, {
            statID: mapping.statID,
            modifierType: mapping.modifierType,
            statValue: statValue * mapping.multiplier
        });
    }

    // Merge stats parsed from the item description
    for (const stat of parseItemStats(item.description)) {
        const key = `${stat.statID}-${stat.modifierType}`;

        itemStats.set(key, stat);
    }

    return Array.from(itemStats.values());
}