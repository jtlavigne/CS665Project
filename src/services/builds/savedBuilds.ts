
import type { SQLiteDatabase } from "expo-sqlite";

import {
    deleteBuild,
    getAllBuilds,
    getBuildDetails
} from "../../database/databaseQueries";

import { BuildDetails } from "../../types/BuildDetails";
import { BuildEditorState } from "../../types/BuildEditorState";
import { BuildMetadata } from "../../types/BuildMetadata";
import { BuildPersistenceResult } from "../../types/BuildPersistenceResult";

import {
    buildLanes,
    maximumBuildNameLength
} from "../../constants/buildMetadataRules";

import { saveNewBuild } from "./buildPersistence";

// Retrieve complete saved build information
export async function getSavedBuilds(
    db: SQLiteDatabase
): Promise<BuildDetails[]> {

    const builds = await getAllBuilds(db);

    const savedBuilds: BuildDetails[] = [];

    for (const build of builds) {

        const details = await getBuildDetails(
            db,
            build.BuildID
        );

        if (details) {
            savedBuilds.push(details);
        }
    }

    return savedBuilds;
}

// Convert a saved build into editor state
export function createLoadedEditorState(
    details: BuildDetails
): BuildEditorState {

    const items = details.items.map(equippedItem => ({
        itemSlot: equippedItem.itemSlot,

        item: {
            ...equippedItem.item
        },

        stats: equippedItem.stats.map(
            stat => ({ ...stat })
        )
    }));

    items.sort(
        (firstItem, secondItem) =>
            firstItem.itemSlot - secondItem.itemSlot
    );

    return {
        buildID: details.build.BuildID,
        buildName: details.build.BuildName,
        buildDescription: details.build.BuildDescription ?? "",
        lane: details.build.Lane,

        champion: {
            ...details.champion
        },

        championLevel: details.build.ChampionLevel,
        items: items
    };
}

// Load the latest saved build from the database
export async function loadSavedBuild(
    db: SQLiteDatabase,
    buildID: number
): Promise<BuildEditorState> {

    const details = await getBuildDetails(
        db,
        buildID
    );

    if (!details) {
        throw new Error(
            `Build ${buildID} does not exist.`
        );
    }

    return createLoadedEditorState(details);
}

// Duplicate an existing saved build
export async function duplicateSavedBuild(
    db: SQLiteDatabase,
    buildID: number
): Promise<BuildPersistenceResult> {

    const build = await loadSavedBuild(
        db,
        buildID
    );

    const suffix = " (Copy)";

    const buildName =
        build.buildName.slice(
            0,
            maximumBuildNameLength - suffix.length
        ).trimEnd() + suffix;

    const metadata: BuildMetadata = {
        buildName: buildName,

        buildDescription:
            build.buildDescription,

        lane: buildLanes.find(
            lane => lane === build.lane
        ) ?? null
    };

    // Remove the original database identity
    const duplicatedBuild: BuildEditorState = {
        ...build,
        buildID: null
    };

    return await saveNewBuild(
        db,
        duplicatedBuild,
        metadata
    );
}

// Delete a saved build
export async function deleteSavedBuild(
    db: SQLiteDatabase,
    buildID: number
): Promise<void> {

    await deleteBuild(db, buildID);
}
