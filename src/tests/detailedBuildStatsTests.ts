
import { CalculatedBuildStats } from "../types/CalculatedBuildStats";
import { ChampionRecord } from "../types/ChampionRecord";
import { EquippedItem } from "../types/EquippedItem";
import { ItemRecord } from "../types/ItemRecord";
import { ItemStatRecord } from "../types/ItemStatRecord";

import { calculateBuildStats } from "../calculations/buildStats";
import { calculateGrowthMultiplier } from "../calculations/championStats";

interface RegressionResult {
    passed: number;
    failed: number;
    failures: string[];
    randomizedBuilds: number;
    duration: number;
}

export function runDetailedBuildStatsTests(
    champion: ChampionRecord,
    item: ItemRecord,
    randomTestCount: number = 10000
): RegressionResult {

    const startTime = performance.now();

    let passed = 0;
    let failed = 0;

    const failures: string[] = [];

    // Assertion helpers
    function assertEqual(
        name: string,
        actual: number,
        expected: number,
        tolerance: number = 0.000001
    ) {
        if (
            Number.isFinite(actual) &&
            Math.abs(actual - expected) <= tolerance
        ) {
            passed++;
        }
        else {
            failed++;

            failures.push(
                `${name}: expected ${expected}, received ${actual}`
            );
        }
    }

    function assertTrue(
        name: string,
        condition: boolean
    ) {
        if (condition) {
            passed++;
        }
        else {
            failed++;
            failures.push(name);
        }
    }

    function assertThrows(
        name: string,
        operation: () => void
    ) {
        try {
            operation();

            failed++;
            failures.push(`${name}: expected an error`);
        }
        catch {
            passed++;
        }
    }

    // Create synthetic equipment
    function createStat(
        statID: number,
        statName: string,
        statValue: number,
        modifierType: string = "Flat"
    ): ItemStatRecord {

        return {
            ItemID: item.ItemID,
            StatID: statID,
            StatName: statName,
            ModifierType: modifierType,
            StatValue: statValue
        };
    }

    function createEquipment(
        itemSlot: number,
        stats: ItemStatRecord[],
        cost: number = 1000
    ): EquippedItem {

        return {
            itemSlot: itemSlot,
            item: {
                ...item,
                TotalCost: cost
            },
            stats: stats
        };
    }

    function calculate(
        items: EquippedItem[] = [],
        level: number = 18
    ): CalculatedBuildStats {

        return calculateBuildStats(
            champion,
            level,
            items
        );
    }

    // Verify the fixture
    assertEqual(
        "Aatrox fixture",
        champion.ChampionID,
        266
    );

    // Champion level scaling
    console.log("Testing champion level scaling...");

    assertEqual(
        "Level 1 growth multiplier",
        calculateGrowthMultiplier(1),
        0
    );

    assertEqual(
        "Level 2 growth multiplier",
        calculateGrowthMultiplier(2),
        0.72
    );

    assertEqual(
        "Level 18 growth multiplier",
        calculateGrowthMultiplier(18),
        17
    );

    assertThrows(
        "Reject level 0",
        () => calculate([], 0)
    );

    assertThrows(
        "Reject level 19",
        () => calculate([], 19)
    );

    assertThrows(
        "Reject fractional level",
        () => calculate([], 10.5)
    );

    const levelOne = calculate([], 1);
    const base = calculate([], 18);

    assertEqual(
        "Level 1 health",
        levelOne.health.totalValue,
        champion.Health
    );

    assertEqual(
        "Level 1 attack damage",
        levelOne.attackDamage.totalValue,
        champion.AD
    );

    assertEqual(
        "Level 18 health",
        base.health.totalValue,
        champion.Health + champion.HealthGrowth * 17
    );

    assertEqual(
        "Level 18 attack damage",
        base.attackDamage.totalValue,
        champion.AD + champion.ADGrowth * 17
    );

    assertEqual(
        "Level 18 armor",
        base.armor.totalValue,
        champion.Armor + champion.ArmorGrowth * 17
    );

    assertEqual(
        "Level 18 magic resistance",
        base.magicResistance.totalValue,
        champion.MagicResist +
            champion.MagicResistGrowth * 17
    );

    for (let level = 1; level <= 18; level++) {

        const result = calculate([], level);

        assertEqual(
            `Level ${level} health scaling`,
            result.health.totalValue,
            champion.Health +
                champion.HealthGrowth *
                calculateGrowthMultiplier(level)
        );

        assertEqual(
            `Level ${level} attack damage scaling`,
            result.attackDamage.totalValue,
            champion.AD +
                champion.ADGrowth *
                calculateGrowthMultiplier(level)
        );
    }

    // Primary statistics
    console.log("Testing primary statistics...");

    const primary = calculate([
        createEquipment(1, [
            createStat(1, "Health", 400),
            createStat(2, "Mana", 300),
            createStat(3, "Attack Damage", 50),
            createStat(4, "Ability Power", 80),
            createStat(5, "Armor", 40),
            createStat(6, "Magic Resistance", 35)
        ])
    ]);

    assertEqual(
        "Bonus health",
        primary.health.bonusValue,
        400
    );

    assertEqual(
        "Total health",
        primary.health.totalValue,
        base.health.totalValue + 400
    );

    assertEqual(
        "Bonus mana",
        primary.mana.bonusValue,
        300
    );

    assertEqual(
        "Bonus attack damage",
        primary.attackDamage.bonusValue,
        50
    );

    assertEqual(
        "Total attack damage",
        primary.attackDamage.totalValue,
        base.attackDamage.totalValue + 50
    );

    assertEqual(
        "Total ability power",
        primary.abilityPower.totalValue,
        80
    );

    assertEqual(
        "Total armor",
        primary.armor.totalValue,
        base.armor.totalValue + 40
    );

    assertEqual(
        "Total magic resistance",
        primary.magicResistance.totalValue,
        base.magicResistance.totalValue + 35
    );

    // Item aggregation
    console.log("Testing item aggregation...");

    const stacked = calculate([
        createEquipment(1, [
            createStat(1, "Health", 200),
            createStat(3, "Attack Damage", 25)
        ]),
        createEquipment(2, [
            createStat(1, "Health", 300),
            createStat(3, "Attack Damage", 40)
        ])
    ]);

    assertEqual(
        "Stacked health",
        stacked.health.bonusValue,
        500
    );

    assertEqual(
        "Stacked attack damage",
        stacked.attackDamage.bonusValue,
        65
    );

    assertEqual(
        "Stacked equipment count",
        stacked.equippedItemCount,
        2
    );

    // Attack speed
    console.log("Testing attack speed...");

    const attackSpeedBuild = calculate([
        createEquipment(1, [
            createStat(
                7,
                "Attack Speed",
                50,
                "Percent"
            )
        ])
    ]);

    assertEqual(
        "Item attack speed bonus",
        attackSpeedBuild.attackSpeed.itemBonusAttackSpeed,
        50
    );

    assertEqual(
        "Total attack speed bonus",
        attackSpeedBuild.attackSpeed.totalBonusAttackSpeed,
        base.attackSpeed.levelBonusAttackSpeed + 50
    );

    assertEqual(
        "Attack speed ratio calculation",
        attackSpeedBuild.attackSpeed.uncappedAttackSpeed,
        base.attackSpeed.uncappedAttackSpeed +
            base.attackSpeed.attackSpeedRatio * 0.5
    );

    assertEqual(
        "Attack interval",
        attackSpeedBuild.attackSpeed.attackInterval,
        1 / attackSpeedBuild.attackSpeed.attackSpeed
    );

    const cappedAttackSpeed = calculate([
        createEquipment(1, [
            createStat(
                7,
                "Attack Speed",
                1000,
                "Percent"
            )
        ])
    ]);

    assertTrue(
        "Attack speed cap applied",
        cappedAttackSpeed.attackSpeed.isCapped
    );

    assertEqual(
        "Capped attack speed",
        cappedAttackSpeed.attackSpeed.attackSpeed,
        cappedAttackSpeed.attackSpeed.attackSpeedCap
    );

    assertTrue(
        "Uncapped attack speed exceeds cap",
        cappedAttackSpeed.attackSpeed.uncappedAttackSpeed >
            cappedAttackSpeed.attackSpeed.attackSpeedCap
    );

    // Movement speed
    console.log("Testing movement speed...");

    const movementSpeedCases = [
        { raw: 180, expected: 200 },
        { raw: 219, expected: 219.5 },
        { raw: 220, expected: 220 },
        { raw: 345, expected: 345 },
        { raw: 414, expected: 414 },
        { raw: 415, expected: 415 },
        { raw: 416, expected: 415.8 },
        { raw: 450, expected: 443 },
        { raw: 489, expected: 474.2 },
        { raw: 490, expected: 475 },
        { raw: 491, expected: 475.5 },
        { raw: 500, expected: 480 },
        { raw: 600, expected: 530 },
        { raw: 700, expected: 580 }
    ];

    for (const test of movementSpeedCases) {

        const result = calculate([
            createEquipment(1, [
                createStat(
                    10,
                    "Movement Speed",
                    test.raw - champion.MovementSpeed
                )
            ])
        ]);

        assertEqual(
            `Raw movement speed ${test.raw}`,
            result.movementSpeed.rawMovementSpeed,
            test.raw
        );

        assertEqual(
            `Effective movement speed ${test.raw}`,
            result.movementSpeed.movementSpeed,
            test.expected
        );

        assertEqual(
            `Soft cap adjustment ${test.raw}`,
            result.movementSpeed.softCapAdjustment,
            test.expected - test.raw
        );

        assertTrue(
            `Soft cap status ${test.raw}`,
            result.movementSpeed.isSoftCapped ===
                (test.raw !== test.expected)
        );
    }

    const percentageMovementSpeed = calculate([
        createEquipment(1, [
            createStat(10, "Movement Speed", 45),
            createStat(
                10,
                "Movement Speed",
                20,
                "Percent"
            )
        ])
    ]);

    assertEqual(
        "Flat and percentage movement speed",
        percentageMovementSpeed.movementSpeed.rawMovementSpeed,
        (champion.MovementSpeed + 45) * 1.2
    );

    // Critical strikes
    console.log("Testing critical strikes...");

    const criticalBuild = calculate([
        createEquipment(1, [
            createStat(
                8,
                "Critical Strike Chance",
                125,
                "Percent"
            ),
            createStat(
                19,
                "Critical Strike Damage",
                30,
                "Percent"
            )
        ])
    ]);

    assertEqual(
        "Critical strike chance cap",
        criticalBuild.critChance.totalValue,
        100
    );

    assertEqual(
        "Uncapped critical strike chance",
        criticalBuild.uncappedCritChance,
        base.uncappedCritChance + 125
    );

    assertEqual(
        "Bonus critical strike damage",
        criticalBuild.critDamage.bonusValue,
        30
    );

    assertEqual(
        "Total critical strike damage",
        criticalBuild.critDamage.totalValue,
        base.critDamage.totalValue + 30
    );

    // Resistance and effective health
    console.log("Testing resistance and effective health...");

    const resistanceCases = [
        { resistance: -100, multiplier: 1.5 },
        { resistance: -50, multiplier: 4 / 3 },
        { resistance: 0, multiplier: 1 },
        { resistance: 50, multiplier: 2 / 3 },
        { resistance: 100, multiplier: 0.5 },
        { resistance: 200, multiplier: 1 / 3 },
        { resistance: 300, multiplier: 0.25 },
        { resistance: 400, multiplier: 0.2 }
    ];

    for (const test of resistanceCases) {

        const result = calculate([
            createEquipment(1, [
                createStat(
                    5,
                    "Armor",
                    test.resistance -
                        base.armor.totalValue
                ),
                createStat(
                    6,
                    "Magic Resistance",
                    test.resistance -
                        base.magicResistance.totalValue
                )
            ])
        ]);

        assertEqual(
            `Physical resistance ${test.resistance}`,
            result.physicalResistance.resistance,
            test.resistance
        );

        assertEqual(
            `Magical resistance ${test.resistance}`,
            result.magicalResistance.resistance,
            test.resistance
        );

        assertEqual(
            `Physical multiplier ${test.resistance}`,
            result.physicalResistance.damageMultiplier,
            test.multiplier
        );

        assertEqual(
            `Magical multiplier ${test.resistance}`,
            result.magicalResistance.damageMultiplier,
            test.multiplier
        );

        assertEqual(
            `Physical EHP ${test.resistance}`,
            result.physicalResistance.effectiveHealth,
            result.health.totalValue / test.multiplier
        );

        assertEqual(
            `Magical EHP ${test.resistance}`,
            result.magicalResistance.effectiveHealth,
            result.health.totalValue / test.multiplier
        );
    }

    // Penetration and multiplicative stacking
    console.log("Testing penetration...");

    const penetrationBuild = calculate([
        createEquipment(1, [
            createStat(11, "Lethality", 20),
            createStat(
                12,
                "Percent Armor Penetration",
                30,
                "Percent"
            ),
            createStat(
                13,
                "Flat Magic Penetration",
                15
            ),
            createStat(
                26,
                "Percent Magic Penetration",
                40,
                "Percent"
            )
        ]),
        createEquipment(2, [
            createStat(11, "Lethality", 10),
            createStat(
                12,
                "Percent Armor Penetration",
                20,
                "Percent"
            ),
            createStat(
                13,
                "Flat Magic Penetration",
                5
            ),
            createStat(
                26,
                "Percent Magic Penetration",
                20,
                "Percent"
            )
        ])
    ]);

    assertEqual(
        "Stacked lethality",
        penetrationBuild.penetration.lethality,
        30
    );

    assertEqual(
        "Multiplicative armor penetration",
        penetrationBuild.penetration.percentArmorPenetration,
        44
    );

    assertEqual(
        "Stacked flat magic penetration",
        penetrationBuild.penetration.flatMagicPenetration,
        20
    );

    assertEqual(
        "Multiplicative magic penetration",
        penetrationBuild.penetration.percentMagicPenetration,
        52
    );

    assertEqual(
        "Penetration does not change own armor",
        penetrationBuild.armor.totalValue,
        base.armor.totalValue
    );

    assertEqual(
        "Penetration does not change own magic resistance",
        penetrationBuild.magicResistance.totalValue,
        base.magicResistance.totalValue
    );

    // Movement resistance
    console.log("Testing movement resistance...");

    const movementResistance = calculate([
        createEquipment(1, [
            createStat(18, "Tenacity", 30, "Percent"),
            createStat(22, "Slow Resistance", 20, "Percent")
        ]),
        createEquipment(2, [
            createStat(18, "Tenacity", 20, "Percent"),
            createStat(22, "Slow Resistance", 30, "Percent")
        ])
    ]);

    assertEqual(
        "Multiplicative tenacity",
        movementResistance.tenacity.totalValue,
        44
    );

    assertEqual(
        "Multiplicative slow resistance",
        movementResistance.slowResistance.totalValue,
        44
    );

    // Sustain statistics
    console.log("Testing sustain statistics...");

    const sustainBuild = calculate([
        createEquipment(1, [
            createStat(
                14,
                "Life Steal",
                10,
                "Percent"
            ),
            createStat(
                15,
                "Omnivamp",
                8,
                "Percent"
            ),
            createStat(
                16,
                "Health Regeneration",
                100,
                "Percent"
            ),
            createStat(
                17,
                "Mana Regeneration",
                50,
                "Percent"
            ),
            createStat(
                21,
                "Heal and Shield Power",
                15,
                "Percent"
            )
        ])
    ]);

    assertEqual(
        "Life steal",
        sustainBuild.lifeSteal.totalValue,
        10
    );

    assertEqual(
        "Omnivamp",
        sustainBuild.omnivamp.totalValue,
        8
    );

    assertEqual(
        "Health regeneration bonus",
        sustainBuild.healthRegen.totalValue,
        base.healthRegen.totalValue * 2
    );

    assertEqual(
        "Mana regeneration bonus",
        sustainBuild.manaRegen.totalValue,
        base.manaRegen.totalValue * 1.5
    );

    assertEqual(
        "Heal and shield power",
        sustainBuild.healAndShieldPower.totalValue,
        15
    );

    // Utility statistics
    console.log("Testing utility statistics...");

    const utilityBuild = calculate([
        createEquipment(1, [
            createStat(9, "Ability Haste", 50),
            createStat(20, "Attack Range", 100),
            createStat(23, "Item Haste", 25),
            createStat(24, "Gold Per 10 Seconds", 5),
            createStat(25, "Adaptive Force", 20)
        ])
    ]);

    assertEqual(
        "Ability haste",
        utilityBuild.abilityHaste.totalValue,
        50
    );

    assertEqual(
        "Ability cooldown reduction",
        utilityBuild.abilityCooldownReduction,
        50 / 150 * 100
    );

    assertEqual(
        "Item haste",
        utilityBuild.itemHaste.totalValue,
        25
    );

    assertEqual(
        "Item cooldown reduction",
        utilityBuild.itemCooldownReduction,
        20
    );

    assertEqual(
        "Attack range",
        utilityBuild.attackRange.totalValue,
        base.attackRange.totalValue + 100
    );

    assertEqual(
        "Bonus gold per 10 seconds",
        utilityBuild.bonusGoldPer10Seconds.totalValue,
        5
    );

    assertEqual(
        "Adaptive force",
        utilityBuild.adaptiveForce.totalValue,
        20
    );

    // Equipment validation and build cost
    console.log("Testing equipment and build cost...");

    const sixItems = Array.from(
        { length: 6 },
        (_, index) => createEquipment(
            index + 1,
            [],
            (index + 1) * 500
        )
    );

    const fullBuild = calculate(sixItems);

    assertEqual(
        "Full equipment count",
        fullBuild.equippedItemCount,
        6
    );

    assertEqual(
        "Full build cost",
        fullBuild.buildCost.totalCost,
        10500
    );

    assertEqual(
        "Average item cost",
        fullBuild.buildCost.averageItemCost,
        1750
    );

    assertEqual(
        "Remaining equipment slots",
        fullBuild.buildCost.remainingItemSlots,
        0
    );

    assertEqual(
        "Empty build cost",
        base.buildCost.totalCost,
        0
    );

    assertEqual(
        "Empty build remaining slots",
        base.buildCost.remainingItemSlots,
        6
    );

    assertThrows(
        "Reject duplicate equipment slots",
        () => calculate([
            createEquipment(1, []),
            createEquipment(1, [])
        ])
    );

    assertThrows(
        "Reject equipment slot 0",
        () => calculate([
            createEquipment(0, [])
        ])
    );

    assertThrows(
        "Reject equipment slot 7",
        () => calculate([
            createEquipment(7, [])
        ])
    );

    assertThrows(
        "Reject more than six items",
        () => calculate([
            ...sixItems,
            createEquipment(7, [])
        ])
    );

    // Verify statistic breakdown consistency
    function validateBreakdowns(
        result: CalculatedBuildStats,
        name: string
    ) {

        const breakdowns = [
            result.health,
            result.mana,
            result.attackDamage,
            result.abilityPower,
            result.armor,
            result.magicResistance,
            result.critChance,
            result.critDamage,
            result.attackRange,
            result.tenacity,
            result.slowResistance,
            result.healthRegen,
            result.manaRegen,
            result.lifeSteal,
            result.omnivamp,
            result.healAndShieldPower,
            result.abilityHaste,
            result.itemHaste,
            result.bonusGoldPer10Seconds,
            result.adaptiveForce
        ];

        for (
            let index = 0;
            index < breakdowns.length;
            index++
        ) {
            const stat = breakdowns[index];

            assertEqual(
                `${name}: breakdown ${index}`,
                stat.totalValue,
                stat.baseValue + stat.bonusValue
            );
        }
    }

    // Deterministic random number generator
    let seed = 123456789;

    function random(): number {

        seed = (
            Math.imul(seed, 1664525) +
            1013904223
        ) >>> 0;

        return seed / 4294967296;
    }

    function randomInteger(
        minimum: number,
        maximum: number
    ): number {

        return Math.floor(
            random() * (maximum - minimum + 1)
        ) + minimum;
    }

    // Randomized build regression
    console.log(
        `Testing ${randomTestCount} randomized builds...`
    );

    for (
        let testIndex = 0;
        testIndex < randomTestCount;
        testIndex++
    ) {

        const level = randomInteger(1, 18);
        const itemCount = randomInteger(0, 6);

        const items: EquippedItem[] = [];

        let expectedCost = 0;

        for (
            let slot = 1;
            slot <= itemCount;
            slot++
        ) {

            const cost = randomInteger(300, 4000);

            expectedCost += cost;

            items.push(
                createEquipment(
                    slot,
                    [
                        createStat(
                            1,
                            "Health",
                            randomInteger(0, 600)
                        ),
                        createStat(
                            3,
                            "Attack Damage",
                            randomInteger(0, 100)
                        ),
                        createStat(
                            4,
                            "Ability Power",
                            randomInteger(0, 150)
                        ),
                        createStat(
                            5,
                            "Armor",
                            randomInteger(0, 100)
                        ),
                        createStat(
                            6,
                            "Magic Resistance",
                            randomInteger(0, 100)
                        ),
                        createStat(
                            7,
                            "Attack Speed",
                            randomInteger(0, 100),
                            "Percent"
                        ),
                        createStat(
                            8,
                            "Critical Strike Chance",
                            randomInteger(0, 30),
                            "Percent"
                        ),
                        createStat(
                            9,
                            "Ability Haste",
                            randomInteger(0, 50)
                        ),
                        createStat(
                            10,
                            "Movement Speed",
                            randomInteger(0, 60)
                        )
                    ],
                    cost
                )
            );
        }

        try {

            const result = calculate(items, level);

            const name = `Random build ${testIndex + 1}`;

            validateBreakdowns(result, name);

            assertEqual(
                `${name}: champion level`,
                result.championLevel,
                level
            );

            assertEqual(
                `${name}: equipment count`,
                result.equippedItemCount,
                itemCount
            );

            assertEqual(
                `${name}: build cost`,
                result.buildCost.totalCost,
                expectedCost
            );

            assertTrue(
                `${name}: critical strike bounds`,
                result.critChance.totalValue >= 0 &&
                result.critChance.totalValue <= 100
            );

            assertTrue(
                `${name}: attack speed bounds`,
                result.attackSpeed.attackSpeed >= 0.2 &&
                result.attackSpeed.attackSpeed <=
                    result.attackSpeed.attackSpeedCap
            );

            assertEqual(
                `${name}: attack interval`,
                result.attackSpeed.attackInterval,
                1 / result.attackSpeed.attackSpeed
            );

            assertEqual(
                `${name}: movement speed adjustment`,
                result.movementSpeed.movementSpeed,
                result.movementSpeed.rawMovementSpeed +
                    result.movementSpeed.softCapAdjustment
            );

            assertEqual(
                `${name}: physical resistance`,
                result.physicalResistance.resistance,
                result.armor.totalValue
            );

            assertEqual(
                `${name}: magical resistance`,
                result.magicalResistance.resistance,
                result.magicResistance.totalValue
            );

            assertEqual(
                `${name}: physical EHP`,
                result.physicalResistance.effectiveHealth,
                result.health.totalValue *
                    (1 + result.armor.totalValue / 100)
            );

            assertEqual(
                `${name}: magical EHP`,
                result.magicalResistance.effectiveHealth,
                result.health.totalValue *
                    (
                        1 +
                        result.magicResistance.totalValue /
                        100
                    )
            );

            assertEqual(
                `${name}: ability cooldown reduction`,
                result.abilityCooldownReduction,
                result.abilityHaste.totalValue /
                    (100 + result.abilityHaste.totalValue) *
                    100
            );
        }
        catch (error) {

            failed++;

            failures.push(
                `Random build ${testIndex + 1}: ${String(error)}`
            );
        }
    }

    const duration = performance.now() - startTime;

    console.log("Detailed build statistics regression complete.");
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Randomized builds: ${randomTestCount}`);
    console.log(`Duration: ${duration.toFixed(2)} ms`);

    if (failures.length > 0) {
        console.error(failures.slice(0, 50));
    }

    return {
        passed: passed,
        failed: failed,
        failures: failures,
        randomizedBuilds: randomTestCount,
        duration: duration
    };
}
