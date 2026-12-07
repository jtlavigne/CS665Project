import { SQLiteDatabase } from "expo-sqlite";
import { ItemRecord } from "../../types/ItemRecord";

// Retrieve all stored items
export async function getAllItems(
    db: SQLiteDatabase
): Promise<ItemRecord[]> {
    return await db.getAllAsync<ItemRecord>(
        `SELECT *
        FROM Item
        ORDER BY ItemName COLLATE NOCASE;`
    );
}

// Retrieve selectable Summoner's Rift items
export async function getAvailableItems(
    db: SQLiteDatabase
): Promise<ItemRecord[]> {
    return await db.getAllAsync<ItemRecord>(
        `SELECT *
        FROM Item
        WHERE IsActive = 1
            AND IsSelectable = 1
            AND SummonersRift = 1
        ORDER BY ItemName COLLATE NOCASE;`
    );
}

// Retrieve an item by ID
export async function getItemByID(
    db: SQLiteDatabase,
    itemID: number
): Promise<ItemRecord | null> {
    return await db.getFirstAsync<ItemRecord>(
        `SELECT *
        FROM Item
        WHERE ItemID = ?;`,
        [itemID]
    );
}

// Search selectable items by name
export async function searchItems(
    db: SQLiteDatabase,
    searchTerm: string
): Promise<ItemRecord[]> {
    return await db.getAllAsync<ItemRecord>(
        `SELECT *
        FROM Item
        WHERE IsActive = 1
            AND IsSelectable = 1
            AND SummonersRift = 1
            AND ItemName LIKE ?
        ORDER BY ItemName COLLATE NOCASE;`,
        [`%${searchTerm}%`]
    );
}

// Retrieve the total number of stored items
export async function getItemCount(
    db: SQLiteDatabase
): Promise<number> {
    const result = await db.getFirstAsync<{ Count: number }>(
        "SELECT COUNT(*) AS Count FROM Item;"
    );

    return result?.Count ?? 0;
}

// Retrieve the total number of selectable items
export async function getAvailableItemCount(
    db: SQLiteDatabase
): Promise<number> {
    const result = await db.getFirstAsync<{ Count: number }>(
        `SELECT COUNT(*) AS Count
        FROM Item
        WHERE IsActive = 1
            AND IsSelectable = 1
            AND SummonersRift = 1;`
    );

    return result?.Count ?? 0;
}