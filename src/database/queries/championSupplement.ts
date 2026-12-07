import { SQLiteDatabase } from "expo-sqlite";

export async function hasCompleteChampionSupplements(
    db: SQLiteDatabase
): Promise<boolean> {
    // Check stored supplemental champion stats
    const result = await db.getFirstAsync<{
        ChampionCount: number;
        InvalidSupplementCount: number;
    }>(`
        SELECT
            COUNT(*) AS ChampionCount,
            COUNT(
                CASE
                    WHEN AttackSpeedRatio IS NULL
                        OR AttackSpeedRatio < 0
                        OR ADGrowth IS NULL
                        OR ADGrowth < 0
                    THEN 1
                END
            ) AS InvalidSupplementCount
        FROM Champion;
    `);

    return (
        result !== null &&
        result.ChampionCount > 0 &&
        result.InvalidSupplementCount === 0
    );
}