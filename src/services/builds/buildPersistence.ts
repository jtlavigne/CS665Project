
import type { SQLiteDatabase } from "expo-sqlite";

import { BuildEditorState } from "../../types/BuildEditorState";
import { BuildMetadata } from "../../types/BuildMetadata";
import { BuildPersistenceResult } from "../../types/BuildPersistenceResult";
import { CreateBuildInput } from "../../types/CreateBuildInput";
import { CreateBuildItemInput } from "../../types/CreateBuildItemInput";
import { UpdateBuildInput } from "../../types/UpdateBuildInput";

import {
    buildLanes,
    maximumBuildDescriptionLength,
    maximumBuildNameLength
} from "../../constants/buildMetadataRules";

// Convert the editor state into database input
export function createBuildInput(
    build: BuildEditorState,
    metadata: BuildMetadata
): CreateBuildInput {

    const buildName =
        metadata.buildName.trim();

    const buildDescription =
        metadata.buildDescription.trim();

    // Validate build metadata
    if (buildName.length === 0) {
        throw new Error(
            "A build name is required."
        );
    }

    if (
        metadata.buildName.length >
        maximumBuildNameLength
    ) {
        throw new Error(
            `Build name cannot exceed ${
                maximumBuildNameLength
            } characters.`
        );
    }

    if (
        metadata.buildDescription.length >
        maximumBuildDescriptionLength
    ) {
        throw new Error(
            `Description cannot exceed ${
                maximumBuildDescriptionLength
            } characters.`
        );
    }

    if (
        metadata.lane !== null &&
        !buildLanes.includes(metadata.lane)
    ) {
        throw new Error(
            "Invalid build lane."
        );
    }

    // Validate the selected champion
    if (!build.champion) {
        throw new Error(
            "A champion must be selected."
        );
    }

    const championID =
        build.champion.ChampionID;

    if (
        !Number.isSafeInteger(championID) ||
        championID <= 0
    ) {
        throw new Error(
            "Invalid champion ID."
        );
    }

    // Validate the champion level
    if (
        !Number.isInteger(build.championLevel) ||
        build.championLevel < 1 ||
        build.championLevel > 18
    ) {
        throw new Error(
            "Champion level must be between 1 and 18."
        );
    }

    // Validate equipped items
    if (build.items.length > 6) {
        throw new Error(
            "A build cannot contain more than six items."
        );
    }

    const occupiedSlots = new Set<number>();

    const items: CreateBuildItemInput[] = [];

    for (const equippedItem of build.items) {

        const itemSlot =
            equippedItem.itemSlot;

        const itemID =
            equippedItem.item.ItemID;

        if (
            !Number.isInteger(itemSlot) ||
            itemSlot < 1 ||
            itemSlot > 6
        ) {
            throw new Error(
                `Invalid equipment slot: ${itemSlot}.`
            );
        }

        if (occupiedSlots.has(itemSlot)) {
            throw new Error(
                `Duplicate equipment slot: ${itemSlot}.`
            );
        }

        if (
            !Number.isSafeInteger(itemID) ||
            itemID <= 0
        ) {
            throw new Error(
                `Invalid item ID in slot ${itemSlot}.`
            );
        }

        occupiedSlots.add(itemSlot);

        items.push({
            itemSlot: itemSlot,
            itemID: itemID
        });
    }

    items.sort(
        (firstItem, secondItem) =>
            firstItem.itemSlot -
            secondItem.itemSlot
    );

    // Construct the database input
    const input: CreateBuildInput = {
        buildName: buildName,
        championID: championID,
        championLevel: build.championLevel,
        items: items
    };

    if (buildDescription.length > 0) {
        input.buildDescription = buildDescription;
    }

    if (metadata.lane !== null) {
        input.lane = metadata.lane;
    }

    return input;
}

// Prepare an independent editor snapshot
function prepareSavedEditorState(
    build: BuildEditorState,
    input: CreateBuildInput
): BuildEditorState {

    if (!build.champion) {
        throw new Error(
            "A champion must be selected."
        );
    }

    if (
        build.champion.ChampionID !==
        input.championID
    ) {
        throw new Error(
            "Champion does not match the build input."
        );
    }

    if (
        build.championLevel !==
        input.championLevel
    ) {
        throw new Error(
            "Champion level does not match the build input."
        );
    }

    if (
        build.items.length !==
        input.items.length
    ) {
        throw new Error(
            "Equipment count does not match the build input."
        );
    }

    const occupiedSlots = new Set<number>();

    const items = input.items.map(buildItem => {

        if (occupiedSlots.has(buildItem.itemSlot)) {
            throw new Error(
                "Duplicate equipment slot in build input."
            );
        }

        occupiedSlots.add(buildItem.itemSlot);

        const equippedItem = build.items.find(
            item =>
                item.itemSlot === buildItem.itemSlot &&
                item.item.ItemID === buildItem.itemID
        );

        if (!equippedItem) {
            throw new Error(
                `Equipment in slot ${
                    buildItem.itemSlot
                } does not match the build input.`
            );
        }

        return {
            itemSlot: equippedItem.itemSlot,

            item: {
                ...equippedItem.item
            },

            stats: equippedItem.stats.map(
                stat => ({ ...stat })
            )
        };
    });

    items.sort(
        (firstItem, secondItem) =>
            firstItem.itemSlot -
            secondItem.itemSlot
    );

    return {
        buildID: build.buildID,
        buildName: input.buildName,
        buildDescription: input.buildDescription ?? "",
        lane: input.lane ?? null,

        champion: {
            ...build.champion
        },

        championLevel: input.championLevel,
        items: items
    };
}

// Construct the saved editor state
export function createSavedEditorState(
    build: BuildEditorState,
    input: CreateBuildInput,
    buildID: number
): BuildEditorState {

    if (
        !Number.isSafeInteger(buildID) ||
        buildID <= 0
    ) {
        throw new Error(
            "Invalid saved build ID."
        );
    }

    const savedBuild =
        prepareSavedEditorState(build, input);

    savedBuild.buildID = buildID;

    return savedBuild;
}

// Save a new build to the database
export async function saveNewBuild(
    db: SQLiteDatabase,
    build: BuildEditorState,
    metadata: BuildMetadata
): Promise<BuildPersistenceResult> {

    if (build.buildID !== null) {
        throw new Error(
            "This build has already been saved."
        );
    }

    const input =
        createBuildInput(build, metadata);

    const savedBuild =
        prepareSavedEditorState(build, input);

    const { createBuild } =
        await import("../../database/databaseQueries");

    const buildID =
        await createBuild(db, input);

    savedBuild.buildID = buildID;

    return {
        buildID: buildID,
        build: savedBuild
    };
}

// Update an existing saved build
export async function saveExistingBuild(
    db: SQLiteDatabase,
    build: BuildEditorState,
    metadata: BuildMetadata
): Promise<BuildPersistenceResult> {

    const buildID = build.buildID;

    if (
        buildID === null ||
        !Number.isSafeInteger(buildID) ||
        buildID <= 0
    ) {
        throw new Error(
            "A valid saved build ID is required."
        );
    }

    // Validate the updated build
    const input =
        createBuildInput(build, metadata);

    const updateInput: UpdateBuildInput = {
        ...input,
        buildID: buildID
    };

    const savedBuild =
        createSavedEditorState(
            build,
            input,
            buildID
        );

    // Execute the existing queued update transaction
    const { updateBuild } =
        await import("../../database/databaseQueries");

    await updateBuild(
        db,
        updateInput
    );

    return {
        buildID: buildID,
        build: savedBuild
    };
}

// Save the current configuration as a separate build
export async function saveBuildAsNew(
    db: SQLiteDatabase,
    build: BuildEditorState,
    metadata: BuildMetadata
): Promise<BuildPersistenceResult> {

    const newBuild: BuildEditorState = {
        ...build,
        buildID: null
    };

    return await saveNewBuild(
        db,
        newBuild,
        metadata
    );
}

// Select the appropriate persistence operation
export async function saveBuild(
    db: SQLiteDatabase,
    build: BuildEditorState,
    metadata: BuildMetadata
): Promise<BuildPersistenceResult> {

    if (build.buildID === null) {

        return await saveNewBuild(
            db,
            build,
            metadata
        );
    }

    return await saveExistingBuild(
        db,
        build,
        metadata
    );
}
