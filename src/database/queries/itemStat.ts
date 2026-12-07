import { SQLiteDatabase } from "expo-sqlite";
import { ItemRecord } from "../../types/ItemRecord";
import { ItemStatRecord } from "../../types/ItemStatRecord";

// Retrieve all stats for an item
export async function getItemStatsByID(
    db: SQLiteDatabase,
    itemID: number
): Promise<ItemStatRecord[]> {
    return await db.getAllAsync<ItemStatRecord>(
        `SELECT
            ItemStat.ItemID,
            ItemStat.StatID,
            Stat.StatName,
            ItemStat.ModifierType,
            ItemStat.StatValue
        FROM ItemStat
        INNER JOIN Stat
            ON ItemStat.StatID = Stat.StatID
        WHERE ItemStat.ItemID = ?
        ORDER BY ItemStat.StatID, ItemStat.ModifierType;`,
        [itemID]
    );
}

// Retrieve stats for multiple items
export async function getStatsByItemIDs(
    db: SQLiteDatabase,
    itemIDs: number[]
): Promise<ItemStatRecord[]> {

    // Return an empty array if no items are equipped
    if (itemIDs.length === 0) {
        return [];
    }

    // Generate SQL placeholders
    const placeholders = itemIDs.map(() => "?").join(", ");

    return await db.getAllAsync<ItemStatRecord>(
        `SELECT
            ItemStat.ItemID,
            ItemStat.StatID,
            Stat.StatName,
            ItemStat.ModifierType,
            ItemStat.StatValue
        FROM ItemStat
        INNER JOIN Stat
            ON ItemStat.StatID = Stat.StatID
        WHERE ItemStat.ItemID IN (${placeholders})
        ORDER BY ItemStat.ItemID,
            ItemStat.StatID,
            ItemStat.ModifierType;`,
        itemIDs
    );
}

// Retrieve selectable items providing a specific stat
export async function getItemsByStatID(
    db: SQLiteDatabase,
    statID: number
): Promise<ItemRecord[]> {
    return await db.getAllAsync<ItemRecord>(
        `SELECT DISTINCT Item.*
        FROM Item
        INNER JOIN ItemStat
            ON Item.ItemID = ItemStat.ItemID
        WHERE ItemStat.StatID = ?
            AND Item.IsActive = 1
            AND Item.IsSelectable = 1
            AND Item.SummonersRift = 1
        ORDER BY Item.ItemName COLLATE NOCASE;`,
        [statID]
    );
}

// Retrieve the total number of item stat records
export async function getItemStatCount(
    db: SQLiteDatabase
): Promise<number> {
    const result = await db.getFirstAsync<{ Count: number }>(
        "SELECT COUNT(*) AS Count FROM ItemStat;"
    );

    return result?.Count ?? 0;
}