import { SQLiteDatabase } from "expo-sqlite";
import { ChampionSupplement } from "../../types/ChampionSupplement";

export async function populateChampionSupplements(
    db: SQLiteDatabase,
    supplements: ChampionSupplement[]
): Promise<void> {
    // Update supplemental champion stats
    for (const supplement of supplements) {
        if (
            supplement.attackDamageGrowth === null ||
            supplement.attackSpeedRatio === null
        ) {
            throw new Error(
                `Incomplete supplement for champion ${supplement.championID}`
            );
        }

        const result = await db.runAsync(`
            UPDATE Champion
            SET ADGrowth = ?,
                AttackSpeedRatio = ?
            WHERE ChampionID = ?;
        `, [
            supplement.attackDamageGrowth,
            supplement.attackSpeedRatio,
            supplement.championID
        ]);

        if (result.changes !== 1) {
            throw new Error(
                `Failed to update champion ${supplement.championID}`
            );
        }
    }

    console.log("Champion supplement population completed.");
}