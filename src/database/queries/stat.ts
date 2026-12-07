import { SQLiteDatabase } from "expo-sqlite";
import { StatRecord } from "../../types/StatRecord";

// Retrieve all stat definitions
export async function getAllStats(
    db: SQLiteDatabase
): Promise<StatRecord[]> {
    return await db.getAllAsync<StatRecord>(
        `SELECT * FROM Stat
        ORDER BY StatName COLLATE NOCASE;`
    );
}

// Retrieve a stat definition by ID
export async function getStatByID(
    db: SQLiteDatabase,
    statID: number
): Promise<StatRecord | null> {
    return await db.getFirstAsync<StatRecord>(
        `SELECT * FROM Stat
        WHERE StatID = ?;`,
        [statID]
    );
}

// Retrieve the total number of stat definitions
export async function getStatCount(
    db: SQLiteDatabase
): Promise<number> {
    const result = await db.getFirstAsync<{ Count: number }>(
        "SELECT COUNT(*) AS Count FROM Stat;"
    );

    return result?.Count ?? 0;
}