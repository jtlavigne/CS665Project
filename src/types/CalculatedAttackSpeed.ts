export interface CalculatedAttackSpeed {
    baseAttackSpeed: number;
    attackSpeedRatio: number;
    levelBonusAttackSpeed: number;
    itemBonusAttackSpeed: number;
    totalBonusAttackSpeed: number;
    uncappedAttackSpeed: number;
    attackSpeedCap: number;
    attackSpeed: number;
    attackInterval: number;
    isCapped: boolean;
}