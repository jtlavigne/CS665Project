import { SQLiteDatabase } from "expo-sqlite";

// Retrieve the stored data version
export async function getDataVersion(
    db: SQLiteDatabase,
    dataType: string
): Promise<string | null> {
    const result = await db.getFirstAsync<{ Version: string }>(
        "SELECT Version FROM DataVersion WHERE DataType = ?;",
        [dataType]
    );

    return result?.Version ?? null;
}

// Update the stored data version
export async function setDataVersion(
    db: SQLiteDatabase,
    dataType: string,
    version: string
) {
    await db.runAsync(
        `INSERT INTO DataVersion (
            DataType,
            Version,
            LastUpdated
        ) VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(DataType) DO UPDATE SET
            Version = excluded.Version,
            LastUpdated = CURRENT_TIMESTAMP;`,
        [dataType, version]
    );
}