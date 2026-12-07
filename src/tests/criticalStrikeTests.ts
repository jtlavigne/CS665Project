import { AggregatedItemStat } from "../types/AggregatedItemStats";

import {
    applyCriticalStrikeChanceCap,
    calculateCriticalStrikeChance,
    calculateCriticalStrikeDamage,
    calculateUncappedCriticalStrikeChance
} from "../calculations/criticalStrike";

export function runCriticalStrikeTests(): void {

    let passed = 0;
    let failed = 0;

    function assertEqual(
        name: string,
        actual: number,
        expected: number
    ): void {

        if (Math.abs(actual - expected) < 0.000001) {
            passed++;

            console.log(
                `PASS: ${name}`
            );
        }
        else {
            failed++;

            console.error(
                `FAIL: ${name}`,
                `Expected: ${expected}`,
                `Actual: ${actual}`
            );
        }
    }

    function createStat(
        statID: number,
        statName: string,
        statValue: number
    ): AggregatedItemStat {

        return {
            statID: statID,
            statName: statName,
            modifierType: "Percent",
            statValue: statValue
        };
    }

    const emptyStats: AggregatedItemStat[] = [];

    const infinityEdgeStats: AggregatedItemStat[] = [
        createStat(
            8,
            "Critical Strike Chance",
            25
        ),
        createStat(
            19,
            "Critical Strike Damage",
            30
        )
    ];

    const excessCritStats: AggregatedItemStat[] = [
        createStat(
            8,
            "Critical Strike Chance",
            125
        )
    ];

    // Base critical strike statistics
    assertEqual(
        "Base critical strike chance",
        calculateCriticalStrikeChance(
            0,
            emptyStats
        ).totalValue,
        0
    );

    assertEqual(
        "Base critical strike damage",
        calculateCriticalStrikeDamage(
            emptyStats
        ).totalValue,
        200
    );

    assertEqual(
        "Base critical strike damage bonus",
        calculateCriticalStrikeDamage(
            emptyStats
        ).bonusValue,
        0
    );

    // Infinity Edge
    assertEqual(
        "Infinity Edge critical strike chance",
        calculateCriticalStrikeChance(
            0,
            infinityEdgeStats
        ).totalValue,
        25
    );

    assertEqual(
        "Infinity Edge critical strike damage",
        calculateCriticalStrikeDamage(
            infinityEdgeStats
        ).totalValue,
        230
    );

    assertEqual(
        "Infinity Edge bonus critical strike damage",
        calculateCriticalStrikeDamage(
            infinityEdgeStats
        ).bonusValue,
        30
    );

    assertEqual(
        "Infinity Edge base critical strike damage",
        calculateCriticalStrikeDamage(
            infinityEdgeStats
        ).baseValue,
        200
    );

    // Critical strike chance limits
    assertEqual(
        "Critical strike chance cap",
        applyCriticalStrikeChanceCap(125),
        100
    );

    assertEqual(
        "Critical strike chance floor",
        applyCriticalStrikeChanceCap(-10),
        0
    );

    assertEqual(
        "Critical strike chance at cap",
        applyCriticalStrikeChanceCap(100),
        100
    );

    assertEqual(
        "Critical strike chance below cap",
        applyCriticalStrikeChanceCap(75),
        75
    );

    assertEqual(
        "Uncapped critical strike chance",
        calculateUncappedCriticalStrikeChance(
            0,
            excessCritStats
        ),
        125
    );

    assertEqual(
        "Capped build critical strike chance",
        calculateCriticalStrikeChance(
            0,
            excessCritStats
        ).totalValue,
        100
    );

    assertEqual(
        "Capped critical strike bonus",
        calculateCriticalStrikeChance(
            0,
            excessCritStats
        ).bonusValue,
        100
    );

    assertEqual(
        "Champion base critical strike chance",
        calculateCriticalStrikeChance(
            10,
            infinityEdgeStats
        ).totalValue,
        35
    );

    assertEqual(
        "Champion base critical strike chance retained",
        calculateCriticalStrikeChance(
            10,
            infinityEdgeStats
        ).baseValue,
        10
    );

    // Invalid input
    try {
        applyCriticalStrikeChanceCap(NaN);

        failed++;

        console.error(
            "FAIL: Invalid critical strike chance"
        );
    }
    catch {
        passed++;

        console.log(
            "PASS: Invalid critical strike chance rejected"
        );
    }

    console.log("------------------------------");
    console.log("Critical strike regression");
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total: ${passed + failed}`);
    console.log("------------------------------");

    if (failed > 0) {
        throw new Error(
            "Critical strike regression failed."
        );
    }
}