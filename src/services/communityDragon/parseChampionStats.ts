import { ChampionSupplement } from "../../types/ChampionSupplement";
import { CommunityDragonChampion } from "../../types/CommunityDragonChampion";

export const championSupplementParserVersion = "1.0.1";

export function parseChampionStats(
    championID: number,
    championAssetID: string,
    championData: CommunityDragonChampion
): ChampionSupplement {
    // Locate the champion root record
    const rootKey = Object.keys(championData).find(
        key => key.toLowerCase() ===
            `characters/${championAssetID.toLowerCase()}/characterrecords/root`
    );

    if (!rootKey) {
        throw new Error(
            `Champion root record not found: ${championAssetID}`
        );
    }

    const championRecord = championData[rootKey];

    if (!championRecord || typeof championRecord !== "object") {
        throw new Error(
            `Invalid champion root record: ${championAssetID}`
        );
    }

    // Extract supplemental champion stats
    let attackDamageGrowth = normalizeStat(
        championRecord.damagePerLevelModifiable?.baseValue
    );

    const attackSpeedRatio = normalizeStat(
        championRecord.attackSpeedRatioModifiable?.baseValue
    );

    // Handle Senna's omitted AD growth
    if (
        championID === 235 &&
        championRecord.damagePerLevelModifiable === undefined
    ) {
        attackDamageGrowth = 0;
    }

    return {
        championID: championID,
        attackDamageGrowth: attackDamageGrowth,
        attackSpeedRatio: attackSpeedRatio
    };
}

function normalizeStat(value: unknown): number | null {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0
    ) {
        return null;
    }

    return value;
}