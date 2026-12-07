
import { BuildEditorState } from "../types/BuildEditorState";
import { CreateBuildItemInput } from "../types/CreateBuildItemInput";

export interface BuildSnapshot {
    buildName: string;
    buildDescription: string;
    lane: string | null;
    championID: number | null;
    championLevel: number;
    items: CreateBuildItemInput[];
}

// Create a normalized representation of a build
export function createBuildSnapshot(
    build: BuildEditorState
): BuildSnapshot {

    const items = build.items.map(equippedItem => ({
        itemSlot: equippedItem.itemSlot,
        itemID: equippedItem.item.ItemID
    }));

    items.sort(
        (firstItem, secondItem) =>
            firstItem.itemSlot -
            secondItem.itemSlot
    );

    return {
        buildName: build.buildName.trim(),
        buildDescription: build.buildDescription.trim(),
        lane: build.lane,
        championID: build.champion?.ChampionID ?? null,
        championLevel: build.championLevel,
        items: items
    };
}

// Compare two normalized build configurations
export function areBuildSnapshotsEqual(
    first: BuildSnapshot,
    second: BuildSnapshot
): boolean {

    if (
        first.buildName !== second.buildName ||
        first.buildDescription !== second.buildDescription ||
        first.lane !== second.lane ||
        first.championID !== second.championID ||
        first.championLevel !== second.championLevel ||
        first.items.length !== second.items.length
    ) {
        return false;
    }

    for (
        let index = 0;
        index < first.items.length;
        index++
    ) {

        const firstItem = first.items[index];

        const secondItem = second.items[index];

        if (
            firstItem.itemSlot !== secondItem.itemSlot ||
            firstItem.itemID !== secondItem.itemID
        ) {
            return false;
        }
    }

    return true;
}

// Determine whether the editor contains build information
export function hasBuildContent(
    build: BuildEditorState
): boolean {

    return (
        build.buildID !== null ||
        build.champion !== null ||
        build.championLevel !== 18 ||
        build.items.length > 0 ||
        build.buildName.trim().length > 0 ||
        build.buildDescription.trim().length > 0 ||
        build.lane !== null
    );
}

// Determine whether the current build has unsaved changes
export function hasUnsavedBuildChanges(
    build: BuildEditorState,
    savedSnapshot: BuildSnapshot | null
): boolean {

    if (savedSnapshot === null) {
        return hasBuildContent(build);
    }

    const currentSnapshot =
        createBuildSnapshot(build);

    return !areBuildSnapshotsEqual(
        currentSnapshot,
        savedSnapshot
    );
}
