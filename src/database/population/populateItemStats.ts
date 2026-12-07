import { SQLiteDatabase } from "expo-sqlite";
import { getItemStats } from "../../services/dataDragon/getItemStats";
import { Item } from "../../types/Item";

// Populate the ItemStat table
export async function populateItemStats(db: SQLiteDatabase, items: [string, Item][]) {
    for (const [id, item] of items) {

        // Remove previous stats for the item
        await db.runAsync(
            "DELETE FROM ItemStat WHERE ItemID = ?;",
            [Number(id)]
        );

        // Insert normalized item stats
        for (const stat of getItemStats(item)) {
            await db.runAsync(
                `INSERT INTO ItemStat (
                    ItemID,
                    StatID,
                    ModifierType,
                    StatValue
                ) VALUES (?, ?, ?, ?);`,
                [
                    Number(id),
                    stat.statID,
                    stat.modifierType,
                    stat.statValue
                ]
            );
        }
    }

    console.log("Item stat population completed.");
}