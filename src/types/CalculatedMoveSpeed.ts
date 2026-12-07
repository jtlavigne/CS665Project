export interface CalculatedMovementSpeed {
    baseMovementSpeed: number;
    flatBonusMovementSpeed: number;
    percentBonusMovementSpeed: number;
    rawMovementSpeed: number;
    movementSpeed: number;
    bonusMovementSpeed: number;
    softCapAdjustment: number;
    isSoftCapped: boolean;
}