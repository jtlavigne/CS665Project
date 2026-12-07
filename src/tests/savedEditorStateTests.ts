
import type {
    SQLiteDatabase
} from "expo-sqlite";

import {
    createBuildInput,
    createSavedEditorState,
    saveNewBuild
} from "../services/builds/buildPersistence";

import {
    BuildEditorState
} from "../types/BuildEditorState";

import {
    BuildMetadata
} from "../types/BuildMetadata";

import {
    ChampionRecord
} from "../types/ChampionRecord";

import {
    EquippedItem
} from "../types/EquippedItem";

import {
    ItemRecord
} from "../types/ItemRecord";

export interface SavedEditorStateTestResult {
    passed: number;
    failed: number;
    failures: string[];
    duration: number;
}

// Create a synthetic champion fixture
function createTestChampion(): ChampionRecord {

    return {
        ChampionID: 266,
        ChampionAssetID: "Aatrox",
        ChampionName: "Aatrox",
        ChampionTitle: "the Darkin Blade",
        ChampionBlurb: "Synthetic champion fixture",
        ResourceType: "Blood Well",
        ChampionImage: "Aatrox.png",

        Health: 650,
        Mana: 0,
        HealthRegen: 3,
        ManaRegen: 0,

        AD: 60,
        Armor: 38,
        MagicResist: 32,
        AttackSpeed: 0.651,
        AttackRange: 175,
        MovementSpeed: 345,
        CritChance: 0,

        HealthGrowth: 114,
        ManaGrowth: 0,
        HealthRegenGrowth: 1,
        ManaRegenGrowth: 0,

        ADGrowth: 5,
        ArmorGrowth: 4.8,
        MagicResistGrowth: 2.05,
        AttackSpeedGrowth: 2.5,
        CritChanceGrowth: 0,

        AttackSpeedRatio: 0.651
    };
}

// Create a synthetic item fixture
function createTestItem(
    itemID: number
): ItemRecord {

    return {
        ItemID: itemID,
        ItemName: `Test Item ${itemID}`,
        Description: "Synthetic item fixture",
        PlainText: "Test item",
        BaseCost: 500,
        TotalCost: 3000,
        Purchasable: 1,
        SummonersRift: 1,
        ItemImage: `${itemID}.png`,
        IsActive: 1,
        IsSelectable: 1
    };
}

// Create an equipped item with statistics
function createEquippedItem(
    itemSlot: number,
    itemID: number
): EquippedItem {

    return {
        itemSlot: itemSlot,
        item: createTestItem(itemID),

        stats: [
            {
                ItemID: itemID,
                StatID: 3,
                StatName: "Attack Damage",
                ModifierType: "Flat",
                StatValue: 50
            },
            {
                ItemID: itemID,
                StatID: 1,
                StatName: "Health",
                ModifierType: "Flat",
                StatValue: 300
            }
        ]
    };
}

// Create a fresh editor fixture
function createTestBuild(): BuildEditorState {

    return {
        buildID: null,
        buildName: "Original Name",
        buildDescription: "Original Description",
        lane: "Mid",
        champion: createTestChampion(),
        championLevel: 13,

        items: [
            createEquippedItem(6, 6692),
            createEquippedItem(1, 3071),
            createEquippedItem(3, 6333)
        ]
    };
}

// Create a fresh metadata fixture
function createTestMetadata(): BuildMetadata {

    return {
        buildName: "  Saved Build  ",
        buildDescription: "  Saved Description  ",
        lane: "Top"
    };
}

export async function runSavedEditorStateTests():
    Promise<SavedEditorStateTestResult> {

    const startTime = performance.now();

    let passed = 0;
    let failed = 0;

    const failures: string[] = [];

    // Record a test result
    function assert(
        condition: boolean,
        testName: string
    ) {

        if (condition) {
            passed++;
        }
        else {
            failed++;
            failures.push(testName);
        }
    }

    // Compare expected and actual values
    function assertEqual<T>(
        actual: T,
        expected: T,
        testName: string
    ) {

        assert(
            Object.is(actual, expected),

            `${testName}: expected ${
                String(expected)
            }, received ${
                String(actual)
            }.`
        );
    }

    // Verify synchronous errors
    function assertThrows(
        operation: () => void,
        expectedMessage: string,
        testName: string
    ) {

        try {

            operation();

            assert(
                false,
                `${testName}: expected an error.`
            );
        }
        catch (error) {

            const message =
                error instanceof Error
                    ? error.message
                    : String(error);

            assert(
                message.includes(expectedMessage),

                `${testName}: expected "${
                    expectedMessage
                }", received "${message}".`
            );
        }
    }

    // Verify asynchronous errors
    async function assertRejects(
        operation: () => Promise<unknown>,
        expectedMessage: string,
        testName: string
    ) {

        try {

            await operation();

            assert(
                false,
                `${testName}: expected a rejection.`
            );
        }
        catch (error) {

            const message =
                error instanceof Error
                    ? error.message
                    : String(error);

            assert(
                message.includes(expectedMessage),

                `${testName}: expected "${
                    expectedMessage
                }", received "${message}".`
            );
        }
    }

    // Basic saved editor state tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const input =
            createBuildInput(build, metadata);

        const savedBuild =
            createSavedEditorState(
                build,
                input,
                42
            );

        assertEqual(
            savedBuild.buildID,
            42,
            "Saved BuildID assigned"
        );

        assertEqual(
            savedBuild.buildName,
            "Saved Build",
            "Normalized build name applied"
        );

        assertEqual(
            savedBuild.buildDescription,
            "Saved Description",
            "Normalized description applied"
        );

        assertEqual(
            savedBuild.lane,
            "Top",
            "Selected lane applied"
        );

        assertEqual(
            savedBuild.champion?.ChampionID,
            266,
            "Champion ID preserved"
        );

        assertEqual(
            savedBuild.champion?.ChampionName,
            "Aatrox",
            "Champion name preserved"
        );

        assertEqual(
            savedBuild.championLevel,
            13,
            "Champion level preserved"
        );

        assertEqual(
            savedBuild.items.length,
            3,
            "Equipment count preserved"
        );

        assertEqual(
            savedBuild.items[0].itemSlot,
            1,
            "First equipment slot preserved"
        );

        assertEqual(
            savedBuild.items[1].itemSlot,
            3,
            "Middle equipment slot preserved"
        );

        assertEqual(
            savedBuild.items[2].itemSlot,
            6,
            "Last equipment slot preserved"
        );

        assertEqual(
            savedBuild.items[0].item.ItemID,
            3071,
            "First item ID preserved"
        );

        assertEqual(
            savedBuild.items[1].item.ItemID,
            6333,
            "Second item ID preserved"
        );

        assertEqual(
            savedBuild.items[2].item.ItemID,
            6692,
            "Third item ID preserved"
        );

        assertEqual(
            savedBuild.items[0].stats.length,
            2,
            "Item statistics preserved"
        );

        assertEqual(
            savedBuild.items[0].stats[0].StatValue,
            50,
            "Item stat value preserved"
        );
    }

    // Optional metadata tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        metadata.buildDescription = "   ";
        metadata.lane = null;

        const input =
            createBuildInput(build, metadata);

        const savedBuild =
            createSavedEditorState(
                build,
                input,
                43
            );

        assertEqual(
            savedBuild.buildDescription,
            "",
            "Omitted description becomes empty string"
        );

        assertEqual(
            savedBuild.lane,
            null,
            "Omitted lane becomes null"
        );

        assertEqual(
            savedBuild.buildName,
            "Saved Build",
            "Required metadata preserved"
        );
    }

    // Equipment count tests
    {
        const metadata = createTestMetadata();

        for (
            let itemCount = 0;
            itemCount <= 6;
            itemCount++
        ) {

            const build = createTestBuild();

            build.items = Array.from(
                { length: itemCount },
                (_, index) =>
                    createEquippedItem(
                        index + 1,
                        3001 + index
                    )
            );

            const input =
                createBuildInput(build, metadata);

            const savedBuild =
                createSavedEditorState(
                    build,
                    input,
                    44
                );

            assertEqual(
                savedBuild.items.length,
                itemCount,
                `${itemCount} equipped items preserved`
            );

            assert(
                savedBuild.items.every(
                    (item, index) =>
                        item.itemSlot === index + 1 &&
                        item.item.ItemID === 3001 + index
                ),

                `${itemCount} equipment associations preserved`
            );
        }
    }

    // Duplicate item tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        build.items = Array.from(
            { length: 6 },
            (_, index) =>
                createEquippedItem(
                    index + 1,
                    3071
                )
        );

        const input =
            createBuildInput(build, metadata);

        const savedBuild =
            createSavedEditorState(
                build,
                input,
                45
            );

        assertEqual(
            savedBuild.items.length,
            6,
            "Six duplicate items preserved"
        );

        assert(
            savedBuild.items.every(
                item => item.item.ItemID === 3071
            ),
            "Duplicate item identifiers preserved"
        );

        assertEqual(
            new Set(
                savedBuild.items.map(
                    item => item.itemSlot
                )
            ).size,
            6,
            "Duplicate items retain unique slots"
        );

        assert(
            savedBuild.items[0].item !==
                savedBuild.items[1].item,
            "Duplicate item objects remain independent"
        );
    }

    // Original editor state preservation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const input =
            createBuildInput(build, metadata);

        const originalBuild =
            JSON.stringify(build);

        const originalMetadata =
            JSON.stringify(metadata);

        const originalInput =
            JSON.stringify(input);

        const savedBuild =
            createSavedEditorState(
                build,
                input,
                46
            );

        assertEqual(
            JSON.stringify(build),
            originalBuild,
            "Original editor state unchanged"
        );

        assertEqual(
            JSON.stringify(metadata),
            originalMetadata,
            "Original metadata unchanged"
        );

        assertEqual(
            JSON.stringify(input),
            originalInput,
            "Database input unchanged"
        );

        assertEqual(
            build.buildID,
            null,
            "Original BuildID unchanged"
        );

        assertEqual(
            build.items[0].itemSlot,
            6,
            "Original equipment order unchanged"
        );

        assert(
            savedBuild !== build,
            "Saved editor is a new object"
        );

        assert(
            savedBuild.champion !== build.champion,
            "Champion object independently copied"
        );

        assert(
            savedBuild.items !== build.items,
            "Equipment array independently copied"
        );

        const originalItem = build.items.find(
            item => item.itemSlot === 1
        )!;

        const savedItem = savedBuild.items[0];

        assert(
            savedItem !== originalItem,
            "Equipped item independently copied"
        );

        assert(
            savedItem.item !== originalItem.item,
            "Item record independently copied"
        );

        assert(
            savedItem.stats !== originalItem.stats,
            "Item stat array independently copied"
        );

        assert(
            savedItem.stats[0] !==
                originalItem.stats[0],
            "Item stat record independently copied"
        );

        // Modify the saved snapshot
        savedBuild.buildName = "Modified Build";

        if (savedBuild.champion) {
            savedBuild.champion.ChampionName =
                "Modified Champion";
        }

        savedItem.item.ItemName =
            "Modified Item";

        savedItem.stats[0].StatValue = 999;

        savedBuild.items.pop();

        assertEqual(
            JSON.stringify(build),
            originalBuild,
            "Snapshot mutations preserve original editor"
        );

        assertEqual(
            JSON.stringify(input),
            originalInput,
            "Snapshot mutations preserve database input"
        );

        assertEqual(
            JSON.stringify(metadata),
            originalMetadata,
            "Snapshot mutations preserve metadata"
        );
    }

    // Saved BuildID validation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const input =
            createBuildInput(build, metadata);

        const invalidBuildIDs = [
            0,
            -1,
            1.5,
            NaN,
            Infinity,
            -Infinity,
            Number.MAX_SAFE_INTEGER + 1
        ];

        for (const buildID of invalidBuildIDs) {

            assertThrows(
                () => createSavedEditorState(
                    build,
                    input,
                    buildID
                ),

                "Invalid saved build ID",

                `Invalid BuildID ${buildID} rejected`
            );
        }

        const validBuildIDs = [
            1,
            42,
            100000,
            Number.MAX_SAFE_INTEGER
        ];

        for (const buildID of validBuildIDs) {

            assertEqual(
                createSavedEditorState(
                    build,
                    input,
                    buildID
                ).buildID,

                buildID,

                `Valid BuildID ${buildID} accepted`
            );
        }
    }

    // Editor and database input consistency tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const input =
            createBuildInput(build, metadata);

        assertThrows(
            () => createSavedEditorState(
                {
                    ...build,
                    champion: null
                },
                input,
                47
            ),

            "A champion must be selected",

            "Missing champion rejected"
        );

        assertThrows(
            () => createSavedEditorState(
                build,
                {
                    ...input,
                    championID: 9999
                },
                47
            ),

            "Champion does not match",

            "Mismatched champion rejected"
        );

        assertThrows(
            () => createSavedEditorState(
                build,
                {
                    ...input,
                    championLevel: 18
                },
                47
            ),

            "Champion level does not match",

            "Mismatched champion level rejected"
        );

        assertThrows(
            () => createSavedEditorState(
                build,
                {
                    ...input,
                    items: []
                },
                47
            ),

            "Equipment count does not match",

            "Mismatched equipment count rejected"
        );

        assertThrows(
            () => createSavedEditorState(
                build,
                {
                    ...input,
                    items: [
                        {
                            itemSlot: 1,
                            itemID: 9999
                        },
                        input.items[1],
                        input.items[2]
                    ]
                },
                47
            ),

            "does not match the build input",

            "Mismatched item ID rejected"
        );

        assertThrows(
            () => createSavedEditorState(
                build,
                {
                    ...input,
                    items: [
                        {
                            itemSlot: 2,
                            itemID: 3071
                        },
                        input.items[1],
                        input.items[2]
                    ]
                },
                47
            ),

            "does not match the build input",

            "Mismatched equipment slot rejected"
        );

        assertThrows(
            () => createSavedEditorState(
                build,
                {
                    ...input,
                    items: [
                        input.items[0],
                        input.items[0],
                        input.items[2]
                    ]
                },
                47
            ),

            "Duplicate equipment slot",

            "Duplicate input slot rejected"
        );

        const reversedInput = {
            ...input,
            items: [...input.items].reverse()
        };

        const savedBuild =
            createSavedEditorState(
                build,
                reversedInput,
                47
            );

        assertEqual(
            savedBuild.items.map(
                item => item.itemSlot
            ).join(","),

            "1,3,6",

            "Saved equipment order is deterministic"
        );
    }

    // Existing saved build tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        build.buildID = 50;

        const input =
            createBuildInput(build, metadata);

        const savedBuild =
            createSavedEditorState(
                build,
                input,
                51
            );

        assertEqual(
            savedBuild.buildID,
            51,
            "New saved state uses supplied BuildID"
        );

        assertEqual(
            build.buildID,
            50,
            "Original saved BuildID preserved"
        );
    }

    // Persistence preflight rejection tests
    {
        // Invalid operations must reject before
        // accessing the database.
        const unusedDatabase =
            {} as SQLiteDatabase;

        const build = createTestBuild();

        const metadata = createTestMetadata();

        build.buildID = 42;

        const originalBuild =
            JSON.stringify(build);

        await assertRejects(
            () => saveNewBuild(
                unusedDatabase,
                build,
                metadata
            ),

            "This build has already been saved",

            "Existing saved build cannot be created again"
        );

        assertEqual(
            JSON.stringify(build),
            originalBuild,
            "Rejected creation preserves saved editor"
        );

        build.buildID = null;

        const invalidMetadata = {
            ...metadata,
            buildName: ""
        };

        await assertRejects(
            () => saveNewBuild(
                unusedDatabase,
                build,
                invalidMetadata
            ),

            "A build name is required",

            "Invalid metadata rejected before database access"
        );

        await assertRejects(
            () => saveNewBuild(
                unusedDatabase,
                {
                    ...build,
                    champion: null
                },
                metadata
            ),

            "A champion must be selected",

            "Missing champion rejected before database access"
        );

        await assertRejects(
            () => saveNewBuild(
                unusedDatabase,
                {
                    ...build,
                    championLevel: 19
                },
                metadata
            ),

            "Champion level must be between",

            "Invalid level rejected before database access"
        );

        await assertRejects(
            () => saveNewBuild(
                unusedDatabase,
                {
                    ...build,
                    items: [
                        createEquippedItem(1, 3071),
                        createEquippedItem(1, 6333)
                    ]
                },
                metadata
            ),

            "Duplicate equipment slot",

            "Duplicate slots rejected before database access"
        );

        assertEqual(
            build.buildID,
            null,
            "Rejected creation does not assign a BuildID"
        );
    }

    // Deterministic saved state tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const input =
            createBuildInput(build, metadata);

        const firstBuild =
            createSavedEditorState(
                build,
                input,
                100
            );

        const secondBuild =
            createSavedEditorState(
                build,
                input,
                100
            );

        assertEqual(
            JSON.stringify(firstBuild),
            JSON.stringify(secondBuild),
            "Repeated saved state construction is deterministic"
        );

        assert(
            firstBuild !== secondBuild,
            "Each saved state is independently created"
        );

        assert(
            firstBuild.champion !== secondBuild.champion,
            "Repeated construction copies champion"
        );

        assert(
            firstBuild.items !== secondBuild.items,
            "Repeated construction copies equipment"
        );

        assert(
            firstBuild.items[0].stats[0] !==
                secondBuild.items[0].stats[0],
            "Repeated construction copies stat records"
        );
    }

    const duration =
        performance.now() - startTime;

    console.log(
        "Saved Editor State Tests"
    );

    console.log(
        `Passed: ${passed}`
    );

    console.log(
        `Failed: ${failed}`
    );

    console.log(
        `Duration: ${duration.toFixed(2)} ms`
    );

    for (const failure of failures) {
        console.error(failure);
    }

    return {
        passed: passed,
        failed: failed,
        failures: failures,
        duration: duration
    };
}
