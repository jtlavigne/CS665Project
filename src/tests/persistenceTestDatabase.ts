
import * as SQLite from "expo-sqlite";

import {
    initializeDatabase
} from "../database/database";

import {
    ChampionRecord
} from "../types/ChampionRecord";

import {
    ItemRecord
} from "../types/ItemRecord";

import {
    EquippedItem
} from "../types/EquippedItem";

import {
    BuildEditorState
} from "../types/BuildEditorState";

export interface PersistenceTestDatabase {
    databaseName: string;
    db: SQLite.SQLiteDatabase;
    champion: ChampionRecord;
    item: ItemRecord;
}

export const testChampionID = 266;

export const testItemID = 10001;

export const unavailableTestItemID = 10002;

// Populate deterministic regression fixtures
async function populateFixtures(
    db: SQLite.SQLiteDatabase
): Promise<void> {

    await db.withTransactionAsync(async () => {

        await db.runAsync(
            `INSERT INTO Champion (
                ChampionID,
                ChampionAssetID,
                ChampionName,
                ChampionTitle,
                ChampionBlurb,
                ResourceType,
                ChampionImage,
                Health,
                Mana,
                HealthRegen,
                ManaRegen,
                AD,
                Armor,
                MagicResist,
                AttackSpeed,
                AttackRange,
                MovementSpeed,
                CritChance,
                HealthGrowth,
                ManaGrowth,
                HealthRegenGrowth,
                ManaRegenGrowth,
                ADGrowth,
                ArmorGrowth,
                MagicResistGrowth,
                AttackSpeedGrowth,
                CritChanceGrowth,
                AttackSpeedRatio
            )
            VALUES (
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?
            );`,
            [
                testChampionID,
                "Aatrox",
                "Aatrox",
                "Regression Champion",
                "Synthetic regression fixture",
                "None",
                "Aatrox.png",
                650,
                0,
                3,
                0,
                60,
                38,
                32,
                0.651,
                175,
                345,
                0,
                114,
                0,
                1,
                0,
                5,
                4.8,
                2.05,
                2.5,
                0,
                0.651
            ]
        );

        // Create an available item
        await db.runAsync(
            `INSERT INTO Item (
                ItemID,
                ItemName,
                Description,
                PlainText,
                BaseCost,
                TotalCost,
                Purchasable,
                SummonersRift,
                ItemImage,
                IsActive,
                IsSelectable
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [
                testItemID,
                "Regression Item",
                "Synthetic item fixture",
                "Regression statistics",
                1000,
                3000,
                1,
                1,
                null,
                1,
                1
            ]
        );

        // Create an unavailable item
        await db.runAsync(
            `INSERT INTO Item (
                ItemID,
                ItemName,
                BaseCost,
                TotalCost,
                Purchasable,
                SummonersRift,
                IsActive,
                IsSelectable
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
            [
                unavailableTestItemID,
                "Unavailable Regression Item",
                1000,
                3000,
                0,
                1,
                0,
                0
            ]
        );

        // Create item statistic definitions
        await db.runAsync(
            `INSERT INTO Stat (
                StatID,
                StatName
            )
            VALUES (?, ?);`,
            [1, "Health"]
        );

        await db.runAsync(
            `INSERT INTO Stat (
                StatID,
                StatName
            )
            VALUES (?, ?);`,
            [3, "Attack Damage"]
        );

        // Create deterministic item statistics
        await db.runAsync(
            `INSERT INTO ItemStat (
                ItemID,
                StatID,
                ModifierType,
                StatValue
            )
            VALUES (?, ?, ?, ?);`,
            [testItemID, 1, "Flat", 300]
        );

        await db.runAsync(
            `INSERT INTO ItemStat (
                ItemID,
                StatID,
                ModifierType,
                StatValue
            )
            VALUES (?, ?, ?, ?);`,
            [testItemID, 3, "Flat", 50]
        );
    });
}

// Create an isolated regression database
export async function createPersistenceTestDatabase():
    Promise<PersistenceTestDatabase> {

    if (!__DEV__) {
        throw new Error(
            "Persistence regression testing is development-only."
        );
    }

    const databaseName =
        `leagueplanner-regression-${Date.now()}-${
            Math.random().toString(36).slice(2)
        }.db`;

    let db: SQLite.SQLiteDatabase | null = null;

    try {

        db = await initializeDatabase(databaseName);

        await populateFixtures(db);

        const champion =
            await db.getFirstAsync<ChampionRecord>(
                "SELECT * FROM Champion WHERE ChampionID = ?;",
                [testChampionID]
            );

        const item =
            await db.getFirstAsync<ItemRecord>(
                "SELECT * FROM Item WHERE ItemID = ?;",
                [testItemID]
            );

        if (!champion || !item) {
            throw new Error(
                "Failed to initialize regression fixtures."
            );
        }

        return {
            databaseName,
            db,
            champion,
            item
        };
    }
    catch (error) {

        if (db) {
            await db.closeAsync();
        }

        await SQLite.deleteDatabaseAsync(databaseName);

        throw error;
    }
}

// Create equipped item fixtures
export function createTestEquipment(
    item: ItemRecord,
    slots: number[]
): EquippedItem[] {

    return slots.map(itemSlot => ({

        itemSlot,

        item: {
            ...item
        },

        stats: [
            {
                ItemID: item.ItemID,
                StatID: 1,
                StatName: "Health",
                ModifierType: "Flat",
                StatValue: 300
            },
            {
                ItemID: item.ItemID,
                StatID: 3,
                StatName: "Attack Damage",
                ModifierType: "Flat",
                StatValue: 50
            }
        ]
    }));
}

// Create an unsaved editor state
export function createTestEditorState(
    fixture: PersistenceTestDatabase,
    slots: number[] = [1, 3, 6]
): BuildEditorState {

    return {
        buildID: null,
        buildName: "",
        buildDescription: "",
        lane: null,

        champion: {
            ...fixture.champion
        },

        championLevel: 13,

        items: createTestEquipment(
            fixture.item,
            slots
        )
    };
}

// Close and reopen the regression database
export async function reopenPersistenceTestDatabase(
    fixture: PersistenceTestDatabase
): Promise<void> {

    await fixture.db.closeAsync();

    fixture.db = await SQLite.openDatabaseAsync(
        fixture.databaseName
    );

    await fixture.db.execAsync(
        "PRAGMA foreign_keys = ON;"
    );
}

// Remove the isolated regression database
export async function destroyPersistenceTestDatabase(
    fixture: PersistenceTestDatabase
): Promise<void> {

    if (
        !fixture.databaseName.startsWith(
            "leagueplanner-regression-"
        )
    ) {
        throw new Error(
            "Refusing to delete a non-regression database."
        );
    }

    await fixture.db.closeAsync();

    await SQLite.deleteDatabaseAsync(
        fixture.databaseName
    );
}
