import { Champion } from "../../types/Champion";
import { ChampionSupplement } from "../../types/ChampionSupplement";

export function validateChampionSupplements(
    champions: Champion[],
    supplements: ChampionSupplement[]
): void {
    // Validate dataset size
    if (champions.length === 0) {
        throw new Error("Champion dataset is empty.");
    }

    if (supplements.length !== champions.length) {
        throw new Error(
            "Champion supplement count does not match champion count."
        );
    }

    // Validate champion IDs
    const championIDs = new Set<number>();

    for (const champion of champions) {
        const championID = Number(champion.key);

        if (!Number.isInteger(championID) || championID <= 0) {
            throw new Error(
                `Invalid champion ID: ${champion.key}`
            );
        }

        if (championIDs.has(championID)) {
            throw new Error(
                `Duplicate champion ID: ${championID}`
            );
        }

        championIDs.add(championID);
    }

    const supplementIDs = new Set<number>();

    // Validate supplemental champion data
    for (const supplement of supplements) {
        if (!championIDs.has(supplement.championID)) {
            throw new Error(
                `Unexpected champion supplement: ${supplement.championID}`
            );
        }

        if (supplementIDs.has(supplement.championID)) {
            throw new Error(
                `Duplicate champion supplement: ${supplement.championID}`
            );
        }

        supplementIDs.add(supplement.championID);

        if (!isValidStat(supplement.attackDamageGrowth)) {
            throw new Error(
                `Invalid AD growth for champion ${supplement.championID}`
            );
        }

        if (!isValidStat(supplement.attackSpeedRatio)) {
            throw new Error(
                `Invalid attack speed ratio for champion ${supplement.championID}`
            );
        }
    }

    console.log("Champion supplements validated successfully.");
}

function isValidStat(value: unknown): boolean {
    return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0
    );
}