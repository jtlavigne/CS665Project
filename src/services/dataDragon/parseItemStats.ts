import { ItemStat } from "../../types/ItemStat";
import { descriptionStatMapping } from "./statMapping";

// Extract stats from item descriptions
export function parseItemStats(description: string): ItemStat[] {
    const itemStats: ItemStat[] = [];

    // Extract the stats section
    const statsSection = description.match(/<stats>(.*?)<\/stats>/s);

    if (!statsSection) {
        return itemStats;
    }

    // Separate individual stats
    const statLines = statsSection[1].split("<br>");

    for (const statLine of statLines) {
        const cleanLine = statLine.replace(/<[^>]*>/g, "").trim();

        const statMatch = cleanLine.match(/^([+-]?\d+(?:\.\d+)?)(%?)\s+(.+)$/);

        if (!statMatch) {
            if (cleanLine.length > 0) {
                console.log("Unparsed description stat:", cleanLine);
            }
            continue;
        }

        const statValue = Number(statMatch[1]);
        const modifierType = statMatch[2] === "%" ? "Percent" : "Flat";
        const statName = statMatch[3].trim();
        let statID = descriptionStatMapping[statName];

        // Separate flat and percentage penetration
        if (statName === "Magic Penetration") {
            statID = modifierType === "Percent" ? 26 : 13;
        }

        if (statName === "Armor Penetration") {
            statID = modifierType === "Percent" ? 12 : 11;
        }

        if (statID === undefined) {
            console.log("Unmapped description stat:", statName);
            continue;
        }

        itemStats.push({
            statID,
            modifierType,
            statValue
        });
    }

    return itemStats;
}