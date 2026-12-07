
import {
    createBuildInput
} from "../services/builds/buildPersistence";

import {
    BuildEditorState
} from "../types/BuildEditorState";

import {
    BuildLane,
    BuildMetadata
} from "../types/BuildMetadata";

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
    buildLanes,
    maximumBuildDescriptionLength,
    maximumBuildNameLength
} from "../constants/buildMetadataRules";

export interface BuildPersistenceTestResult {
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

// Create a synthetic equipped item
function createEquippedItem(
    itemSlot: number,
    itemID: number
): EquippedItem {

    return {
        itemSlot: itemSlot,
        item: createTestItem(itemID),
        stats: []
    };
}

// Create a fresh editor fixture
function createTestBuild(): BuildEditorState {

    return {
        buildID: null,
        buildName: "",
        buildDescription: "",
        lane: null,
        champion: createTestChampion(),
        championLevel: 13,
        items: [
            createEquippedItem(1, 3071),
            createEquippedItem(3, 6333),
            createEquippedItem(6, 6692)
        ]
    };
}

// Create a fresh metadata fixture
function createTestMetadata(): BuildMetadata {

    return {
        buildName: "Aatrox Bruiser",
        buildDescription: "Test build description",
        lane: "Top"
    };
}

export function runBuildPersistenceTests():
    BuildPersistenceTestResult {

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

        const isEqual =
            Object.is(actual, expected);

        assert(
            isEqual,
            `${testName}: expected ${
                String(expected)
            }, received ${
                String(actual)
            }`
        );
    }

    // Verify that invalid input throws an error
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
                `${testName}: expected error containing "${
                    expectedMessage
                }", received "${message}".`
            );
        }
    }

    // Basic conversion tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const input =
            createBuildInput(build, metadata);

        assertEqual(
            input.buildName,
            "Aatrox Bruiser",
            "Build name conversion"
        );

        assertEqual(
            input.championID,
            266,
            "Champion ID conversion"
        );

        assertEqual(
            input.championLevel,
            13,
            "Champion level conversion"
        );

        assertEqual(
            input.buildDescription,
            "Test build description",
            "Description conversion"
        );

        assertEqual(
            input.lane,
            "Top",
            "Lane conversion"
        );

        assertEqual(
            input.items.length,
            3,
            "Equipment count conversion"
        );

        assertEqual(
            input.items[0].itemSlot,
            1,
            "First equipment slot"
        );

        assertEqual(
            input.items[1].itemSlot,
            3,
            "Nonconsecutive equipment slot"
        );

        assertEqual(
            input.items[2].itemSlot,
            6,
            "Last equipment slot"
        );

        assertEqual(
            input.items[0].itemID,
            3071,
            "First item ID"
        );

        assertEqual(
            input.items[1].itemID,
            6333,
            "Second item ID"
        );

        assertEqual(
            input.items[2].itemID,
            6692,
            "Third item ID"
        );

        assert(
            !("buildID" in input),
            "BuildID excluded from creation input"
        );

        assert(
            !("champion" in input),
            "Champion object excluded"
        );

        assert(
            !("stats" in input.items[0]),
            "Item statistics excluded"
        );

        assert(
            !("item" in input.items[0]),
            "Item object excluded"
        );
    }

    // Metadata normalization tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        metadata.buildName =
            "  Aatrox Bruiser  ";

        metadata.buildDescription =
            "  First line\nSecond line  ";

        const input =
            createBuildInput(build, metadata);

        assertEqual(
            input.buildName,
            "Aatrox Bruiser",
            "Name whitespace normalization"
        );

        assertEqual(
            input.buildDescription,
            "First line\nSecond line",
            "Description whitespace normalization"
        );

        metadata.buildName = "A  B";

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildName,
            "A  B",
            "Internal name whitespace preserved"
        );

        metadata.buildDescription = "";

        assert(
            !("buildDescription" in
                createBuildInput(build, metadata)),
            "Empty description omitted"
        );

        metadata.buildDescription = "   ";

        assert(
            !("buildDescription" in
                createBuildInput(build, metadata)),
            "Whitespace-only description omitted"
        );

        metadata.lane = null;

        assert(
            !("lane" in
                createBuildInput(build, metadata)),
            "Null lane omitted"
        );

        metadata.buildName = "测试 Build";

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildName,
            "测试 Build",
            "Unicode build name preserved"
        );
    }

    // Build name validation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        metadata.buildName = "";

        assertThrows(
            () => createBuildInput(build, metadata),
            "A build name is required",
            "Empty name rejected"
        );

        metadata.buildName = "   ";

        assertThrows(
            () => createBuildInput(build, metadata),
            "A build name is required",
            "Whitespace-only name rejected"
        );

        metadata.buildName = "A";

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildName.length,
            1,
            "One-character name accepted"
        );

        metadata.buildName =
            "A".repeat(
                maximumBuildNameLength - 1
            );

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildName.length,
            maximumBuildNameLength - 1,
            "Name below character limit"
        );

        metadata.buildName =
            "A".repeat(
                maximumBuildNameLength
            );

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildName.length,
            maximumBuildNameLength,
            "Name at character limit"
        );

        metadata.buildName =
            "A".repeat(
                maximumBuildNameLength + 1
            );

        assertThrows(
            () => createBuildInput(build, metadata),
            "Build name cannot exceed",
            "Name above character limit rejected"
        );

        metadata.buildName =
            "A".repeat(
                maximumBuildNameLength
            ) + " ";

        assertThrows(
            () => createBuildInput(build, metadata),
            "Build name cannot exceed",
            "Raw name length validated before trimming"
        );
    }

    // Description validation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        metadata.buildDescription =
            "B".repeat(
                maximumBuildDescriptionLength - 1
            );

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildDescription?.length,
            maximumBuildDescriptionLength - 1,
            "Description below character limit"
        );

        metadata.buildDescription =
            "B".repeat(
                maximumBuildDescriptionLength
            );

        assertEqual(
            createBuildInput(
                build,
                metadata
            ).buildDescription?.length,
            maximumBuildDescriptionLength,
            "Description at character limit"
        );

        metadata.buildDescription =
            "B".repeat(
                maximumBuildDescriptionLength + 1
            );

        assertThrows(
            () => createBuildInput(build, metadata),
            "Description cannot exceed",
            "Description above limit rejected"
        );

        metadata.buildDescription =
            "B".repeat(
                maximumBuildDescriptionLength
            ) + " ";

        assertThrows(
            () => createBuildInput(build, metadata),
            "Description cannot exceed",
            "Raw description length validated"
        );
    }

    // Lane validation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        for (const lane of buildLanes) {

            metadata.lane = lane;

            assertEqual(
                createBuildInput(
                    build,
                    metadata
                ).lane,
                lane,
                `${lane} lane accepted`
            );
        }

        metadata.lane =
            "Invalid" as BuildLane;

        assertThrows(
            () => createBuildInput(build, metadata),
            "Invalid build lane",
            "Unsupported lane rejected"
        );

        metadata.lane =
            "" as BuildLane;

        assertThrows(
            () => createBuildInput(build, metadata),
            "Invalid build lane",
            "Empty lane string rejected"
        );
    }

    // Champion validation tests
    {
        const metadata = createTestMetadata();

        const missingChampion = createTestBuild();

        missingChampion.champion = null;

        assertThrows(
            () => createBuildInput(
                missingChampion,
                metadata
            ),
            "A champion must be selected",
            "Missing champion rejected"
        );

        const invalidChampionIDs = [
            0,
            -1,
            1.5,
            NaN,
            Infinity,
            Number.MAX_SAFE_INTEGER + 1
        ];

        for (const championID of invalidChampionIDs) {

            const build = createTestBuild();

            build.champion = {
                ...createTestChampion(),
                ChampionID: championID
            };

            assertThrows(
                () => createBuildInput(
                    build,
                    metadata
                ),
                "Invalid champion ID",
                `Invalid champion ID ${championID}`
            );
        }
    }

    // Champion level validation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        for (let level = 1; level <= 18; level++) {

            build.championLevel = level;

            assertEqual(
                createBuildInput(
                    build,
                    metadata
                ).championLevel,
                level,
                `Champion level ${level} accepted`
            );
        }

        const invalidLevels = [
            0,
            -1,
            19,
            100,
            1.5,
            NaN,
            Infinity,
            -Infinity
        ];

        for (const level of invalidLevels) {

            build.championLevel = level;

            assertThrows(
                () => createBuildInput(
                    build,
                    metadata
                ),
                "Champion level must be between",
                `Invalid champion level ${level}`
            );
        }
    }

    // Equipment count validation tests
    {
        const metadata = createTestMetadata();

        for (
            let itemCount = 0;
            itemCount <= 6;
            itemCount++
        ) {

            const build = createTestBuild();

            build.items = [];

            for (
                let slot = 1;
                slot <= itemCount;
                slot++
            ) {

                build.items.push(
                    createEquippedItem(
                        slot,
                        3000 + slot
                    )
                );
            }

            const input =
                createBuildInput(build, metadata);

            assertEqual(
                input.items.length,
                itemCount,
                `${itemCount} equipped items accepted`
            );
        }

        const build = createTestBuild();

        build.items = Array.from(
            { length: 7 },
            (_, index) =>
                createEquippedItem(
                    index + 1,
                    3071
                )
        );

        assertThrows(
            () => createBuildInput(build, metadata),
            "more than six items",
            "Seven equipped items rejected"
        );
    }

    // Equipment slot validation tests
    {
        const metadata = createTestMetadata();

        const invalidSlots = [
            0,
            -1,
            7,
            1.5,
            NaN,
            Infinity
        ];

        for (const itemSlot of invalidSlots) {

            const build = createTestBuild();

            build.items = [
                createEquippedItem(
                    itemSlot,
                    3071
                )
            ];

            assertThrows(
                () => createBuildInput(
                    build,
                    metadata
                ),
                "Invalid equipment slot",
                `Invalid equipment slot ${itemSlot}`
            );
        }

        const build = createTestBuild();

        build.items = [
            createEquippedItem(1, 3071),
            createEquippedItem(1, 6333)
        ];

        assertThrows(
            () => createBuildInput(build, metadata),
            "Duplicate equipment slot",
            "Duplicate equipment slot rejected"
        );

        build.items = [
            createEquippedItem(6, 6692),
            createEquippedItem(1, 3071),
            createEquippedItem(3, 6333)
        ];

        const input =
            createBuildInput(build, metadata);

        assertEqual(
            input.items[0].itemSlot,
            1,
            "Unsorted equipment first slot"
        );

        assertEqual(
            input.items[1].itemSlot,
            3,
            "Unsorted equipment middle slot"
        );

        assertEqual(
            input.items[2].itemSlot,
            6,
            "Unsorted equipment last slot"
        );

        assertEqual(
            input.items[0].itemID,
            3071,
            "Item association preserved after sorting"
        );

        assertEqual(
            input.items[2].itemID,
            6692,
            "Last item association preserved"
        );
    }

    // Item ID validation tests
    {
        const metadata = createTestMetadata();

        const invalidItemIDs = [
            0,
            -1,
            1.5,
            NaN,
            Infinity,
            Number.MAX_SAFE_INTEGER + 1
        ];

        for (const itemID of invalidItemIDs) {

            const build = createTestBuild();

            build.items = [
                createEquippedItem(
                    1,
                    itemID
                )
            ];

            assertThrows(
                () => createBuildInput(
                    build,
                    metadata
                ),
                "Invalid item ID",
                `Invalid item ID ${itemID}`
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

        assertEqual(
            input.items.length,
            6,
            "Six duplicate items accepted"
        );

        assert(
            input.items.every(
                item => item.itemID === 3071
            ),
            "Duplicate item IDs preserved"
        );

        assertEqual(
            new Set(
                input.items.map(
                    item => item.itemSlot
                )
            ).size,
            6,
            "Duplicate items occupy unique slots"
        );
    }

    // Original state preservation tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        build.items.reverse();

        metadata.buildName =
            "  Normalized Build  ";

        const originalBuild =
            JSON.stringify(build);

        const originalMetadata =
            JSON.stringify(metadata);

        const input =
            createBuildInput(build, metadata);

        assertEqual(
            JSON.stringify(build),
            originalBuild,
            "Original build state unchanged"
        );

        assertEqual(
            JSON.stringify(metadata),
            originalMetadata,
            "Original metadata unchanged"
        );

        assertEqual(
            build.items[0].itemSlot,
            6,
            "Original equipment order unchanged"
        );

        input.items[0].itemID = 9999;

        assert(
            build.items.every(
                item => item.item.ItemID !== 9999
            ),
            "Converted equipment independent of editor"
        );

        input.buildName = "Modified Input";

        assertEqual(
            metadata.buildName,
            "  Normalized Build  ",
            "Converted metadata independent of draft"
        );

        metadata.buildName = "";

        const invalidMetadata =
            JSON.stringify(metadata);

        assertThrows(
            () => createBuildInput(build, metadata),
            "A build name is required",
            "Invalid conversion throws"
        );

        assertEqual(
            JSON.stringify(build),
            originalBuild,
            "Failed conversion preserves editor"
        );

        assertEqual(
            JSON.stringify(metadata),
            invalidMetadata,
            "Failed conversion preserves metadata"
        );
    }

    // Existing saved build conversion tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        build.buildID = 42;

        build.buildName = "Original Build";

        build.buildDescription =
            "Original description";

        build.lane = "Mid";

        const input =
            createBuildInput(build, metadata);

        assert(
            !("buildID" in input),
            "Existing BuildID excluded from input"
        );

        assertEqual(
            input.buildName,
            metadata.buildName,
            "Draft name takes precedence"
        );

        assertEqual(
            input.buildDescription,
            metadata.buildDescription,
            "Draft description takes precedence"
        );

        assertEqual(
            input.lane,
            metadata.lane,
            "Draft lane takes precedence"
        );

        assertEqual(
            build.buildID,
            42,
            "Existing BuildID remains unchanged"
        );
    }

    // Deterministic conversion tests
    {
        const build = createTestBuild();

        const metadata = createTestMetadata();

        const firstInput =
            createBuildInput(build, metadata);

        const secondInput =
            createBuildInput(build, metadata);

        assertEqual(
            JSON.stringify(firstInput),
            JSON.stringify(secondInput),
            "Repeated conversion is deterministic"
        );

        assert(
            firstInput !== secondInput,
            "Each conversion creates a new input"
        );

        assert(
            firstInput.items !== secondInput.items,
            "Each conversion creates a new item array"
        );

        assert(
            firstInput.items[0] !==
                secondInput.items[0],
            "Each conversion creates new item records"
        );
    }

    const duration =
        performance.now() - startTime;

    console.log(
        "Build Persistence Conversion Tests"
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
