import { SQLiteDatabase } from "expo-sqlite";
import { createContext, useContext } from "react";

// Create the database context
export const DatabaseContext = createContext<SQLiteDatabase | null>(null);

// Retrieve the shared database connection
export function useDatabase(): SQLiteDatabase {
    const db = useContext(DatabaseContext);

    if (db === null) {
        throw new Error("Database has not been initialized.");
    }

    return db;
}