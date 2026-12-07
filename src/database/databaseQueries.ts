import { SQLiteDatabase } from "expo-sqlite";
import { executeDatabaseOperation } from "./databaseQueue";

import * as buildQueries from "./queries/build";
import * as calculationDataQueries from "./queries/calculationData";
import * as championQueries from "./queries/champion";
import * as dataVersionQueries from "./queries/dataVersion";
import * as itemQueries from "./queries/item";
import * as itemStatQueries from "./queries/itemStat";
import * as statQueries from "./queries/stat";

// Champion queries
export function getAllChampions(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => championQueries.getAllChampions(db)
    );
}

export function getChampionByID(
    db: SQLiteDatabase,
    championID: number
) {
    return executeDatabaseOperation(
        () => championQueries.getChampionByID(db, championID)
    );
}

export function searchChampions(
    db: SQLiteDatabase,
    searchTerm: string
) {
    return executeDatabaseOperation(
        () => championQueries.searchChampions(db, searchTerm)
    );
}

export function getChampionCount(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => championQueries.getChampionCount(db)
    );
}

// Item queries
export function getAllItems(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => itemQueries.getAllItems(db)
    );
}

export function getAvailableItems(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => itemQueries.getAvailableItems(db)
    );
}

export function getItemByID(
    db: SQLiteDatabase,
    itemID: number
) {
    return executeDatabaseOperation(
        () => itemQueries.getItemByID(db, itemID)
    );
}

export function searchItems(
    db: SQLiteDatabase,
    searchTerm: string
) {
    return executeDatabaseOperation(
        () => itemQueries.searchItems(db, searchTerm)
    );
}

export function getItemCount(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => itemQueries.getItemCount(db)
    );
}

export function getAvailableItemCount(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => itemQueries.getAvailableItemCount(db)
    );
}

// Item stat queries
export function getItemStatsByID(
    db: SQLiteDatabase,
    itemID: number
) {
    return executeDatabaseOperation(
        () => itemStatQueries.getItemStatsByID(db, itemID)
    );
}

export function getStatsByItemIDs(
    db: SQLiteDatabase,
    itemIDs: number[]
) {
    return executeDatabaseOperation(
        () => itemStatQueries.getStatsByItemIDs(db, itemIDs)
    );
}

export function getItemsByStatID(
    db: SQLiteDatabase,
    statID: number
) {
    return executeDatabaseOperation(
        () => itemStatQueries.getItemsByStatID(db, statID)
    );
}

export function getItemStatCount(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => itemStatQueries.getItemStatCount(db)
    );
}

// Stat queries
export function getAllStats(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => statQueries.getAllStats(db)
    );
}

export function getStatByID(
    db: SQLiteDatabase,
    statID: number
) {
    return executeDatabaseOperation(
        () => statQueries.getStatByID(db, statID)
    );
}

export function getStatCount(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => statQueries.getStatCount(db)
    );
}

// Build queries
export function getAllBuilds(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => buildQueries.getAllBuilds(db)
    );
}

export function getBuildByID(
    db: SQLiteDatabase,
    buildID: number
) {
    return executeDatabaseOperation(
        () => buildQueries.getBuildByID(db, buildID)
    );
}

export function getBuildItems(
    db: SQLiteDatabase,
    buildID: number
) {
    return executeDatabaseOperation(
        () => buildQueries.getBuildItems(db, buildID)
    );
}

export function getBuildCount(db: SQLiteDatabase) {
    return executeDatabaseOperation(
        () => buildQueries.getBuildCount(db)
    );
}

export function searchBuilds(
    db: SQLiteDatabase,
    searchTerm: string
) {
    return executeDatabaseOperation(
        () => buildQueries.searchBuilds(db, searchTerm)
    );
}

export function getEquippedItems(
    db: SQLiteDatabase,
    buildID: number
) {
    return executeDatabaseOperation(
        () => buildQueries.getEquippedItems(db, buildID)
    );
}

export function getBuildDetails(
    db: SQLiteDatabase,
    buildID: number
) {
    return executeDatabaseOperation(
        () => buildQueries.getBuildDetails(db, buildID)
    );
}

export function getCalculationDataStatus(
    db: SQLiteDatabase
) {
    return executeDatabaseOperation(
        () => calculationDataQueries.getCalculationDataStatus(db)
    );
}

export function getDataVersion(
    db: SQLiteDatabase,
    dataType: string
): Promise<string | null> {
    return executeDatabaseOperation(
        () => dataVersionQueries.getDataVersion(db, dataType)
    );
}

// Build write operations
export {
    createBuild, deleteBuild, updateBuild
} from "./queries/build";

