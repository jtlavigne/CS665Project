
import {
    createContext,
    ReactNode,
    useContext,
    useMemo,
    useRef,
    useState
} from "react";

import { BuildEditorState } from "../types/BuildEditorState";
import { ChampionRecord } from "../types/ChampionRecord";
import { EquippedItem } from "../types/EquippedItem";

import {
    BuildSnapshot,
    createBuildSnapshot,
    hasBuildContent,
    hasUnsavedBuildChanges
} from "../utils/buildSnapshot";

export type BuildEditorStatus =
    "empty" |
    "unsaved" |
    "saved" |
    "modified";

type PendingBuildAction =
    () => void | Promise<void>;

interface BuildEditorContextValue {
    build: BuildEditorState;

    savedSnapshot: BuildSnapshot | null;

    editorStatus: BuildEditorStatus;

    hasUnsavedChanges: boolean;

    setBuildName: (name: string) => void;

    setBuildDescription: (description: string) => void;

    setLane: (lane: string | null) => void;

    setChampion: (champion: ChampionRecord) => void;

    setChampionLevel: (level: number) => void;

    setItem: (item: EquippedItem) => void;

    removeItem: (itemSlot: number) => void;

    clearItems: () => void;

    resetBuild: () => void;

    loadBuild: (build: BuildEditorState) => void;

    setPendingAction: (action: PendingBuildAction) => void;

    clearPendingAction: () => void;

    runPendingAction: () => Promise<boolean>;
}

interface BuildEditorProviderProps {
    children: ReactNode;
}

const BuildEditorContext =
    createContext<BuildEditorContextValue | null>(null);

function createEmptyBuild(): BuildEditorState {

    return {
        buildID: null,
        buildName: "",
        buildDescription: "",
        lane: null,
        champion: null,
        championLevel: 18,
        items: []
    };
}

export function BuildEditorProvider({
    children
}: BuildEditorProviderProps) {

    const [build, setBuild] =
        useState<BuildEditorState>(
            createEmptyBuild
        );

    const [savedSnapshot, setSavedSnapshot] =
        useState<BuildSnapshot | null>(null);

    const pendingActionRef =
        useRef<PendingBuildAction | null>(null);

    // Determine whether the build has changed
    const hasUnsavedChanges = useMemo(() => {

        return hasUnsavedBuildChanges(
            build,
            savedSnapshot
        );

    }, [build, savedSnapshot]);

    // Determine the current editor status
    const editorStatus: BuildEditorStatus =
        !hasBuildContent(build)

            ? "empty"

            : build.buildID === null

                ? "unsaved"

                : hasUnsavedChanges

                    ? "modified"

                    : "saved";

    // Update build information
    function setBuildName(name: string): void {

        setBuild(previous => ({
            ...previous,
            buildName: name
        }));
    }

    function setBuildDescription(
        description: string
    ): void {

        setBuild(previous => ({
            ...previous,
            buildDescription: description
        }));
    }

    function setLane(lane: string | null): void {

        setBuild(previous => ({
            ...previous,
            lane: lane
        }));
    }

    // Update champion information
    function setChampion(
        champion: ChampionRecord
    ): void {

        setBuild(previous => ({
            ...previous,
            champion: champion
        }));
    }

    function setChampionLevel(level: number): void {

        if (
            !Number.isInteger(level) ||
            level < 1 ||
            level > 18
        ) {
            throw new Error(
                "Invalid champion level."
            );
        }

        setBuild(previous => ({
            ...previous,
            championLevel: level
        }));
    }

    // Equip or replace an item
    function setItem(item: EquippedItem): void {

        if (
            !Number.isInteger(item.itemSlot) ||
            item.itemSlot < 1 ||
            item.itemSlot > 6
        ) {
            throw new Error(
                "Invalid item slot."
            );
        }

        if (
            item.item.IsActive !== 1 ||
            item.item.IsSelectable !== 1 ||
            item.item.SummonersRift !== 1
        ) {
            throw new Error(
                `${item.item.ItemName} is not available.`
            );
        }

        setBuild(previous => {

            const updatedItems =
                previous.items.filter(
                    equippedItem =>
                        equippedItem.itemSlot !== item.itemSlot
                );

            updatedItems.push(item);

            updatedItems.sort(
                (first, second) =>
                    first.itemSlot - second.itemSlot
            );

            return {
                ...previous,
                items: updatedItems
            };
        });
    }

    // Remove an equipped item
    function removeItem(itemSlot: number): void {

        if (
            !Number.isInteger(itemSlot) ||
            itemSlot < 1 ||
            itemSlot > 6
        ) {
            throw new Error(
                "Invalid item slot."
            );
        }

        setBuild(previous => ({
            ...previous,

            items: previous.items.filter(
                item => item.itemSlot !== itemSlot
            )
        }));
    }

    function clearItems(): void {

        setBuild(previous => ({
            ...previous,
            items: []
        }));
    }

    // Reset the editor and its saved snapshot
    function resetBuild(): void {

        setBuild(createEmptyBuild());

        setSavedSnapshot(null);

        clearPendingAction();
    }

    // Load a build and establish its saved snapshot
    function loadBuild(
        loadedBuild: BuildEditorState
    ): void {

        const editorBuild: BuildEditorState = {
            ...loadedBuild,

            champion: loadedBuild.champion
                ? { ...loadedBuild.champion }
                : null,

            items: loadedBuild.items.map(
                equippedItem => ({
                    itemSlot: equippedItem.itemSlot,

                    item: {
                        ...equippedItem.item
                    },

                    stats: equippedItem.stats.map(
                        stat => ({ ...stat })
                    )
                })
            )
        };

        editorBuild.items.sort(
            (first, second) =>
                first.itemSlot - second.itemSlot
        );

        const snapshot =
            editorBuild.buildID !== null

                ? createBuildSnapshot(editorBuild)

                : null;

        setBuild(editorBuild);

        setSavedSnapshot(snapshot);
    }

    // Store an action until saving is complete
    function setPendingAction(
        action: PendingBuildAction
    ): void {

        pendingActionRef.current = action;
    }

    function clearPendingAction(): void {

        pendingActionRef.current = null;
    }

    // Execute the pending action only once
    async function runPendingAction(): Promise<boolean> {

        const action =
            pendingActionRef.current;

        if (!action) {
            return false;
        }

        pendingActionRef.current = null;

        await action();

        return true;
    }

    return (
        <BuildEditorContext.Provider value={{
            build,
            savedSnapshot,
            editorStatus,
            hasUnsavedChanges,
            setBuildName,
            setBuildDescription,
            setLane,
            setChampion,
            setChampionLevel,
            setItem,
            removeItem,
            clearItems,
            resetBuild,
            loadBuild,
            setPendingAction,
            clearPendingAction,
            runPendingAction
        }}>
            {children}
        </BuildEditorContext.Provider>
    );
}

export function useBuildEditor(): BuildEditorContextValue {

    const context =
        useContext(BuildEditorContext);

    if (context === null) {
        throw new Error(
            "Build editor has not been initialized."
        );
    }

    return context;
}
