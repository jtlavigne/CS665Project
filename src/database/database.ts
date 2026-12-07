
import * as SQLite from "expo-sqlite";

import { Platform } from "react-native";

import { buildSchema } from "./sql/Build";
import { buildItemSchema } from "./sql/BuildItem";
import { championSchema } from "./sql/Champion";
import { dataVersionSchema } from "./sql/DataVersion";
import { itemSchema } from "./sql/Item";
import { itemStatSchema } from "./sql/ItemStat";
import { statSchema } from "./sql/Stat";

// Create database tables
async function createTables(
    db: SQLite.SQLiteDatabase
): Promise<void> {

    await db.execAsync(dataVersionSchema);
    await db.execAsync(championSchema);
    await db.execAsync(itemSchema);
    await db.execAsync(statSchema);
    await db.execAsync(itemStatSchema);
    await db.execAsync(buildSchema);
    await db.execAsync(buildItemSchema);
}

export async function initializeDatabase(
    databaseName: string = "leagueplanner.db"
): Promise<SQLite.SQLiteDatabase> {

    console.log("Starting database initialization");

    console.log("Database platform:", Platform.OS);

    // Open database
    const db = await SQLite.openDatabaseAsync(databaseName);

    // Enable foreign key enforcement
    await db.execAsync("PRAGMA foreign_keys = ON;");

    // Enable Write-Ahead Logging
    await db.execAsync("PRAGMA journal_mode = WAL;");

    // Initialize database tables
    if (Platform.OS === "web") {

        await db.withTransactionAsync(async () => {

            await createTables(db);
        });
    }
    else {

        await db.withExclusiveTransactionAsync(async (txn) => {

            await createTables(txn);
        });
    }

    console.log("All tables created successfully.");

    // Update existing Item table schema
    const itemColumns = await db.getAllAsync<{ name: string }>(
        "PRAGMA table_info(Item);"
    );

    // Add IsActive column if it doesn't exist
    if (!itemColumns.some(column => column.name === "IsActive")) {

        await db.execAsync(
            "ALTER TABLE Item ADD COLUMN IsActive INTEGER NOT NULL DEFAULT 1;"
        );

        console.log("Added IsActive column to Item table.");
    }

    // Add item eligibility column
    if (!itemColumns.some(column => column.name === "IsSelectable")) {

        await db.execAsync(
            "ALTER TABLE Item ADD COLUMN IsSelectable INTEGER NOT NULL DEFAULT 0;"
        );

        console.log("Added IsSelectable column to Item table.");
    }

    // Update existing Champion table schema
    const championColumns = await db.getAllAsync<{ name: string }>(
        "PRAGMA table_info(Champion);"
    );

    // Add AttackSpeedRatio column if it doesn't exist
    if (!championColumns.some(column => column.name === "AttackSpeedRatio")) {

        await db.execAsync(
            "ALTER TABLE Champion ADD COLUMN AttackSpeedRatio REAL;"
        );

        console.log("Added AttackSpeedRatio column to Champion table.");
    }

    console.log("Initialization completed");

    return db;
}

export default initializeDatabase;
