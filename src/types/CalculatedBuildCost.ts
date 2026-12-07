import { CalculatedItemCost } from "./CalculatedItemCost";

export interface CalculatedBuildCost {
    totalCost: number;
    averageItemCost: number;
    equippedItemCount: number;
    remainingItemSlots: number;
    itemCosts: CalculatedItemCost[];
}