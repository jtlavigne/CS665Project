
import {
    createBuild,
    getBuildByID,
    getBuildCount,
    getBuildDetails,
    getBuildItems
} from "../database/databaseQueries";

import {
    saveNewBuild
} from "../services/builds/buildPersistence";

import {
    BuildMetadata
} from "../types/BuildMetadata";

import {
    CreateBuildInput
} from "../types/CreateBuildInput";

import {
    createPersistenceTestDatabase,
    createTestEditorState,
    destroyPersistenceTestDatabase,
    PersistenceTestDatabase,
    reopenPersistenceTestDatabase,
    unavailableTestItemID
} from "./persistenceTestDatabase";

export interface SQLitePersistenceTestResult {
    passed: number;
    failed: number;
    failures: string[];
    duration: number;
}

export async function runSQLitePersistenceTests():
    Promise<SQLitePersistenceTestResult> {

    const startTime = performance.now();

    let passed = 0;
    let failed = 0;

    const failures: string[] = [];

    let fixture: PersistenceTestDatabase | null = null;

    function assert(
        condition: boolean,
        message: string
    ): void {

        if (condition) {
            passed++;
        }
        else {
            failed++;
            failures.push(message);
        }
    }

    async function assertRejects(
        operation: () => Promise<unknown>,
        message: string,
        expectedError?: string
    ): Promise<void> {

        try {

            await operation();

            assert(false, message);
        }
        catch (error) {

            const errorMessage =
                error instanceof Error
                    ? error.message
                    : String(error);

            assert(
                expectedError === undefined ||
                errorMessage.includes(expectedError),
                `${message}: ${errorMessage}`
            );
        }
    }

    try {

        fixture =
            await createPersistenceTestDatabase();

        const testDatabase = fixture;

        const db = fixture.db;

        const championID =
            fixture.champion.ChampionID;

        const itemID =
            fixture.item.ItemID;

        const metadata: BuildMetadata = {
            buildName: "  Persistence Test  ",
            buildDescription: "  Test Description  ",
            lane: "Top"
        };

        function createInput(
            name: string = "Regression Build"
        ): CreateBuildInput {

            return {
                buildName: name,
                championID,
                championLevel: 13,
                buildDescription: "Regression Description",
                lane: "Top",
                items: [
                    {
                        itemSlot: 1,
                        itemID
                    },
                    {
                        itemSlot: 3,
                        itemID
                    },
                    {
                        itemSlot: 6,
                        itemID
                    }
                ]
            };
        }

        async function getEquipmentCount():
            Promise<number> {

            const result =
                await db.getFirstAsync<{
                    Count: number;
                }>(
                    `SELECT COUNT(*) AS Count
                    FROM BuildItem;`
                );

            return result?.Count ?? 0;
        }

        // Verify database initialization
        assert(
            await getBuildCount(db) === 0,
            "Regression database must start with zero builds."
        );

        assert(
            await getEquipmentCount() === 0,
            "Regression database must start with zero equipment records."
        );

        const foreignKeys =
            await db.getFirstAsync<{
                foreign_keys: number;
            }>("PRAGMA foreign_keys;");

        assert(
            foreignKeys?.foreign_keys === 1,
            "Foreign key enforcement must be enabled."
        );

        // Save a build through the production service
        const editor =
            createTestEditorState(testDatabase);

        const result = await saveNewBuild(
            db,
            editor,
            metadata
        );

        assert(
            Number.isSafeInteger(result.buildID) &&
            result.buildID > 0,
            "Saved BuildID must be a positive integer."
        );

        assert(
            result.build.buildID === result.buildID,
            "Returned editor must contain the committed BuildID."
        );

        assert(
            editor.buildID === null,
            "Original editor must remain unchanged."
        );

        assert(
            await getBuildCount(db) === 1,
            "Exactly one Build record must be inserted."
        );

        assert(
            await getEquipmentCount() === 3,
            "Exactly three BuildItem records must be inserted."
        );

        // Verify stored metadata
        const savedBuild = await getBuildByID(
            db,
            result.buildID
        );

        assert(
            savedBuild !== null,
            "Saved build must be retrievable."
        );

        assert(
            savedBuild?.BuildName === "Persistence Test",
            "Stored build name must be normalized."
        );

        assert(
            savedBuild?.BuildDescription ===
                "Test Description",
            "Stored description must be normalized."
        );

        assert(
            savedBuild?.Lane === "Top",
            "Stored lane must match the selected lane."
        );

        assert(
            savedBuild?.ChampionID === championID,
            "Stored champion must match the editor."
        );

        assert(
            savedBuild?.ChampionLevel === 13,
            "Stored champion level must match the editor."
        );

        assert(
            Boolean(savedBuild?.DateCreated),
            "DateCreated must be populated."
        );

        assert(
            Boolean(savedBuild?.DateModified),
            "DateModified must be populated."
        );

        // Verify nonconsecutive equipment slots
        const savedItems = await getBuildItems(
            db,
            result.buildID
        );

        assert(
            savedItems.length === 3,
            "Saved build must contain three equipment records."
        );

        assert(
            JSON.stringify(
                savedItems.map(item => item.ItemSlot)
            ) === JSON.stringify([1, 3, 6]),
            "Nonconsecutive equipment slots must be preserved."
        );

        assert(
            savedItems.every(
                item => item.ItemID === itemID
            ),
            "All stored item IDs must match."
        );

        assert(
            savedItems.every(
                item => item.BuildID === result.buildID
            ),
            "Equipment must reference the correct BuildID."
        );

        // Verify complete build retrieval
        const details = await getBuildDetails(
            db,
            result.buildID
        );

        assert(
            details !== null,
            "Complete build details must be retrievable."
        );

        assert(
            details?.champion.ChampionID === championID,
            "Retrieved champion must match."
        );

        assert(
            details?.items.length === 3,
            "Retrieved equipment count must match."
        );

        assert(
            details?.items.every(
                item => item.stats.length === 2
            ) === true,
            "Each equipped item must contain its statistics."
        );

        assert(
            details?.items.every(
                item => item.stats.some(
                    stat =>
                        stat.StatID === 3 &&
                        stat.StatValue === 50
                )
            ) === true,
            "Retrieved attack damage must match the fixture."
        );

        // Save a build without equipment
        const emptyResult = await saveNewBuild(
            db,
            createTestEditorState(testDatabase, []),
            {
                buildName: "Empty Equipment",
                buildDescription: "",
                lane: null
            }
        );

        assert(
            (
                await getBuildItems(
                    db,
                    emptyResult.buildID
                )
            ).length === 0,
            "A zero-item build must have no equipment records."
        );

        const emptyBuild = await getBuildByID(
            db,
            emptyResult.buildID
        );

        assert(
            emptyBuild?.Lane === null,
            "An omitted lane must be stored as NULL."
        );

        assert(
            emptyBuild?.BuildDescription === null,
            "An omitted description must be stored as NULL."
        );

        // Save a build with six identical items
        const fullResult = await saveNewBuild(
            db,
            createTestEditorState(
                testDatabase,
                [1, 2, 3, 4, 5, 6]
            ),
            {
                buildName: "Full Equipment",
                buildDescription: "",
                lane: null
            }
        );

        const fullItems = await getBuildItems(
            db,
            fullResult.buildID
        );

        assert(
            fullItems.length === 6,
            "A full build must contain six equipment records."
        );

        assert(
            fullItems.every(
                item => item.ItemID === itemID
            ),
            "Duplicate item IDs must be preserved."
        );

        assert(
            new Set(
                fullItems.map(item => item.ItemSlot)
            ).size === 6,
            "All six equipment slots must remain unique."
        );

        // Verify duplicate build names
        const duplicateResult = await saveNewBuild(
            db,
            createTestEditorState(testDatabase),
            metadata
        );

        assert(
            duplicateResult.buildID !== result.buildID,
            "Duplicate names must receive independent BuildIDs."
        );

        const duplicateBuild = await getBuildByID(
            db,
            duplicateResult.buildID
        );

        assert(
            duplicateBuild?.BuildName ===
                savedBuild?.BuildName,
            "Duplicate build names must be permitted."
        );

        // Verify validation failures do not insert records
        const invalidInputs: {
            name: string;
            input: CreateBuildInput;
        }[] = [
            {
                name: "Empty name",
                input: {
                    ...createInput(),
                    buildName: " "
                }
            },
            {
                name: "Missing champion",
                input: {
                    ...createInput(),
                    championID: 999999
                }
            },
            {
                name: "Level below minimum",
                input: {
                    ...createInput(),
                    championLevel: 0
                }
            },
            {
                name: "Level above maximum",
                input: {
                    ...createInput(),
                    championLevel: 19
                }
            },
            {
                name: "Fractional level",
                input: {
                    ...createInput(),
                    championLevel: 13.5
                }
            },
            {
                name: "Missing item",
                input: {
                    ...createInput(),
                    items: [
                        {
                            itemSlot: 1,
                            itemID: 999999
                        }
                    ]
                }
            },
            {
                name: "Unavailable item",
                input: {
                    ...createInput(),
                    items: [
                        {
                            itemSlot: 1,
                            itemID: unavailableTestItemID
                        }
                    ]
                }
            },
            {
                name: "Invalid slot",
                input: {
                    ...createInput(),
                    items: [
                        {
                            itemSlot: 7,
                            itemID
                        }
                    ]
                }
            },
            {
                name: "Duplicate slot",
                input: {
                    ...createInput(),
                    items: [
                        {
                            itemSlot: 1,
                            itemID
                        },
                        {
                            itemSlot: 1,
                            itemID
                        }
                    ]
                }
            },
            {
                name: "Too many items",
                input: {
                    ...createInput(),
                    items: Array.from(
                        { length: 7 },
                        (_, index) => ({
                            itemSlot: index + 1,
                            itemID
                        })
                    )
                }
            }
        ];

        for (const test of invalidInputs) {

            const previousBuildCount =
                await getBuildCount(db);

            const previousEquipmentCount =
                await getEquipmentCount();

            await assertRejects(
                () => createBuild(db, test.input),
                `${test.name} must be rejected.`
            );

            assert(
                await getBuildCount(db) ===
                    previousBuildCount,
                `${test.name} must not insert a Build record.`
            );

            assert(
                await getEquipmentCount() ===
                    previousEquipmentCount,
                `${test.name} must not insert equipment records.`
            );
        }

        // Verify existing build protection
        const existingBuildCount =
            await getBuildCount(db);

        await assertRejects(
            () => saveNewBuild(
                db,
                result.build,
                metadata
            ),
            "An already saved editor must be rejected.",
            "already been saved"
        );

        assert(
            await getBuildCount(db) === existingBuildCount,
            "An already saved editor must not be inserted again."
        );

        // Verify foreign key enforcement
        await assertRejects(
            () => db.runAsync(
                `INSERT INTO Build (
                    BuildName,
                    ChampionID,
                    ChampionLevel
                )
                VALUES (?, ?, ?);`,
                ["Invalid Champion FK", 999999, 13]
            ),
            "Invalid champion foreign key must be rejected."
        );

        await assertRejects(
            () => db.runAsync(
                `INSERT INTO BuildItem (
                    BuildID,
                    ItemSlot,
                    ItemID
                )
                VALUES (?, ?, ?);`,
                [999999, 1, itemID]
            ),
            "Invalid BuildID foreign key must be rejected."
        );

        await assertRejects(
            () => db.runAsync(
                `INSERT INTO BuildItem (
                    BuildID,
                    ItemSlot,
                    ItemID
                )
                VALUES (?, ?, ?);`,
                [result.buildID, 2, 999999]
            ),
            "Invalid item foreign key must be rejected."
        );

        // Force a failure during equipment insertion
        const beforeRollbackBuildCount =
            await getBuildCount(db);

        const beforeRollbackEquipmentCount =
            await getEquipmentCount();

        await db.execAsync(
            `CREATE TRIGGER RegressionRollback
            BEFORE INSERT ON BuildItem
            WHEN NEW.ItemSlot = 3
            BEGIN
                SELECT RAISE(
                    ABORT,
                    'Forced regression rollback'
                );
            END;`
        );

        try {

            await assertRejects(
                () => createBuild(
                    db,
                    createInput("Rollback Test")
                ),
                "Forced equipment insertion failure must reject.",
                "Forced regression rollback"
            );

            assert(
                await getBuildCount(db) ===
                    beforeRollbackBuildCount,
                "Rollback must remove the inserted Build record."
            );

            assert(
                await getEquipmentCount() ===
                    beforeRollbackEquipmentCount,
                "Rollback must remove previously inserted equipment."
            );

            const partialBuild =
                await db.getFirstAsync<{
                    BuildID: number;
                }>(
                    `SELECT BuildID FROM Build
                    WHERE BuildName = ?;`,
                    ["Rollback Test"]
                );

            assert(
                partialBuild === null,
                "No partially saved build may remain."
            );
        }
        finally {

            await db.execAsync(
                "DROP TRIGGER IF EXISTS RegressionRollback;"
            );
        }

        // Verify recovery after a failed transaction
        const recoveredID = await createBuild(
            db,
            createInput("Recovery Test")
        );

        assert(
            recoveredID > 0,
            "A valid save must succeed after rollback."
        );

        assert(
            await getBuildCount(db) ===
                beforeRollbackBuildCount + 1,
            "Recovery must insert exactly one build."
        );

        assert(
            (
                await getBuildItems(db, recoveredID)
            ).length === 3,
            "Recovered build must contain all equipment."
        );

        // Verify concurrent queued saves
        const beforeConcurrentCount =
            await getBuildCount(db);

        const beforeConcurrentEquipment =
            await getEquipmentCount();

        const concurrentCount = 10;

        const concurrentIDs = await Promise.all(
            Array.from(
                { length: concurrentCount },
                (_, index) => createBuild(
                    db,
                    createInput(
                        `Concurrent Build ${index + 1}`
                    )
                )
            )
        );

        assert(
            concurrentIDs.length === concurrentCount,
            "All concurrent saves must return BuildIDs."
        );

        assert(
            new Set(concurrentIDs).size === concurrentCount,
            "Concurrent saves must receive unique BuildIDs."
        );

        assert(
            await getBuildCount(db) ===
                beforeConcurrentCount + concurrentCount,
            "Concurrent saves must insert the exact build count."
        );

        assert(
            await getEquipmentCount() ===
                beforeConcurrentEquipment +
                concurrentCount * 3,
            "Concurrent saves must insert the exact equipment count."
        );

        for (const buildID of concurrentIDs) {

            const items = await getBuildItems(
                db,
                buildID
            );

            assert(
                items.length === 3 &&
                items.every(
                    item => item.BuildID === buildID
                ),
                `Concurrent build ${buildID} must own its equipment.`
            );
        }

        // Verify database integrity before reopening
        const foreignKeyViolations =
            await db.getAllAsync(
                "PRAGMA foreign_key_check;"
            );

        assert(
            foreignKeyViolations.length === 0,
            "Database must contain no foreign key violations."
        );

        const integrity =
            await db.getFirstAsync<{
                integrity_check: string;
            }>("PRAGMA integrity_check;");

        assert(
            integrity?.integrity_check === "ok",
            "SQLite integrity check must succeed."
        );

        const finalBuildCount =
            await getBuildCount(db);

        const finalEquipmentCount =
            await getEquipmentCount();

        assert(
            finalBuildCount === 15,
            "Expected exactly 15 successfully committed builds."
        );

        assert(
            finalEquipmentCount === 45,
            "Expected exactly 45 committed equipment records."
        );

        // Verify persistence across database reopening
        await reopenPersistenceTestDatabase(
            testDatabase
        );

        const reopenedDB = testDatabase.db;

        assert(
            await getBuildCount(reopenedDB) ===
                finalBuildCount,
            "Build count must survive database reopening."
        );

        const reopenedEquipmentCount =
            await reopenedDB.getFirstAsync<{
                Count: number;
            }>(
                `SELECT COUNT(*) AS Count
                FROM BuildItem;`
            );

        assert(
            reopenedEquipmentCount?.Count ===
                finalEquipmentCount,
            "Equipment count must survive database reopening."
        );

        const reopenedBuild = await getBuildByID(
            reopenedDB,
            result.buildID
        );

        assert(
            reopenedBuild?.BuildName ===
                "Persistence Test",
            "Saved metadata must survive database reopening."
        );

        const reopenedItems = await getBuildItems(
            reopenedDB,
            result.buildID
        );

        assert(
            JSON.stringify(
                reopenedItems.map(item => item.ItemSlot)
            ) === JSON.stringify([1, 3, 6]),
            "Equipment slots must survive database reopening."
        );

        const reopenedForeignKeys =
            await reopenedDB.getFirstAsync<{
                foreign_keys: number;
            }>("PRAGMA foreign_keys;");

        assert(
            reopenedForeignKeys?.foreign_keys === 1,
            "Foreign keys must be enabled after reopening."
        );
    }
    catch (error) {

        failed++;

        failures.push(
            `Unexpected regression error: ${String(error)}`
        );
    }
    finally {

        if (fixture) {

            try {

                await destroyPersistenceTestDatabase(
                    fixture
                );

                passed++;
            }
            catch (error) {

                failed++;

                failures.push(
                    `Regression cleanup failed: ${String(error)}`
                );
            }
        }
    }

    const duration =
        performance.now() - startTime;

    console.log("SQLite Persistence Tests");

    console.log("Passed:", passed);

    console.log("Failed:", failed);

    console.log(
        "Duration:",
        duration.toFixed(2),
        "ms"
    );

    for (const failure of failures) {

        console.error(failure);
    }

    return {
        passed,
        failed,
        failures,
        duration
    };
}
