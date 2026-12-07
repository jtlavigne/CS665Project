import { SQLiteDatabase } from "expo-sqlite";
import { ChampionRecord } from "../../types/ChampionRecord";

// Retrieve all champions
export async function getAllChampions(
    db: SQLiteDatabase
): Promise<ChampionRecord[]> {
    return await db.getAllAsync<ChampionRecord>(
        `SELECT *
        FROM Champion
        ORDER BY ChampionName COLLATE NOCASE;`
    );
}

// Retrieve a champion by ID
export async function getChampionByID(
    db: SQLiteDatabase,
    championID: number
): Promise<ChampionRecord | null> {
    return await db.getFirstAsync<ChampionRecord>(
        `SELECT *
        FROM Champion
        WHERE ChampionID = ?;`,
        [championID]
    );
}

// Search champions by name
export async function searchChampions(
    db: SQLiteDatabase,
    searchTerm: string
): Promise<ChampionRecord[]> {
    return await db.getAllAsync<ChampionRecord>(
        `SELECT *
        FROM Champion
        WHERE ChampionName LIKE ?
        ORDER BY ChampionName COLLATE NOCASE;`,
        [`%${searchTerm}%`]
    );
}

// Retrieve the total number of champions
export async function getChampionCount(
    db: SQLiteDatabase
): Promise<number> {
    const result = await db.getFirstAsync<{ Count: number }>(
        "SELECT COUNT(*) AS Count FROM Champion;"
    );

    return result?.Count ?? 0;
}