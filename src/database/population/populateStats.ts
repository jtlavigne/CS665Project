import { SQLiteDatabase } from "expo-sqlite";

// Define available stats
const stats = [
    { id: 1, name: "Health" },
    { id: 2, name: "Mana" },
    { id: 3, name: "Attack Damage" },
    { id: 4, name: "Ability Power" },
    { id: 5, name: "Armor" },
    { id: 6, name: "Magic Resistance" },
    { id: 7, name: "Attack Speed" },
    { id: 8, name: "Critical Strike Chance" },
    { id: 9, name: "Ability Haste" },
    { id: 10, name: "Movement Speed" },
    { id: 11, name: "Lethality" },
    { id: 12, name: "Percent Armor Penetration" },
    { id: 13, name: "Flat Magic Penetration" },
    { id: 14, name: "Life Steal" },
    { id: 15, name: "Omnivamp" },
    { id: 16, name: "Health Regeneration" },
    { id: 17, name: "Mana Regeneration" },
    { id: 18, name: "Tenacity" },
    { id: 19, name: "Critical Strike Damage" },
    { id: 20, name: "Attack Range" },
    { id: 21, name: "Heal and Shield Power" },
    { id: 22, name: "Slow Resistance" },
    { id: 23, name: "Item Haste" },
    { id: 24, name: "Gold Per 10 Seconds" },
    { id: 25, name: "Adaptive Force" },
    { id: 26, name: "Percent Magic Penetration" }
];

// Populate the Stat table
export async function populateStats(db: SQLiteDatabase) {
    for (const stat of stats) {
        await db.runAsync(
            `INSERT INTO Stat (StatID, StatName)
            VALUES (?, ?)
            ON CONFLICT(StatID) DO UPDATE SET
                StatName = excluded.StatName;`,
            [stat.id, stat.name]
        );
    }

    console.log("Stat population completed.");
}