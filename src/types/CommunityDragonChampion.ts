export interface CommunityDragonStat {
    baseValue?: number;
}

export interface CommunityDragonChampionRecord {
    damagePerLevelModifiable?: CommunityDragonStat;
    attackSpeedRatioModifiable?: CommunityDragonStat;
}

export interface CommunityDragonChampion {
    [key: string]: CommunityDragonChampionRecord;
}