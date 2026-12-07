import { CalculatedBuildCost } from "../types/CalculatedBuildCost";
import { CalculatedItemCost } from "../types/CalculatedItemCost";
import { EquippedItem } from "../types/EquippedItem";

// Calculate the cost of an equipped item
export function calculateItemCost(
    equippedItem: EquippedItem
): CalculatedItemCost {

    const itemCost = equippedItem.item.TotalCost;

    if (itemCost === null ||
        !Number.isSafeInteger(itemCost) ||
        itemCost < 0) {

        throw new Error(
            `Invalid cost for ${equippedItem.item.ItemName}.`
        );
    }

    return {
        itemID: equippedItem.item.ItemID,
        itemName: equippedItem.item.ItemName,
        itemSlot: equippedItem.itemSlot,
        itemCost: itemCost
    };
}

// Calculate the complete build cost
export function calculateBuildCost(
    equippedItems: EquippedItem[]
): CalculatedBuildCost {

    if (equippedItems.length > 6) {
        throw new Error(
            "A build cannot contain more than six items."
        );
    }

    const usedSlots = new Set<number>();
    const itemCosts: CalculatedItemCost[] = [];

    let totalCost = 0;

    // Calculate individual item costs
    for (const equippedItem of equippedItems) {

        if (!Number.isInteger(equippedItem.itemSlot) ||
            equippedItem.itemSlot < 1 ||
            equippedItem.itemSlot > 6) {

            throw new Error("Invalid item slot.");
        }

        if (usedSlots.has(equippedItem.itemSlot)) {
            throw new Error("Duplicate item slot.");
        }

        usedSlots.add(equippedItem.itemSlot);

        const itemCost = calculateItemCost(equippedItem);

        itemCosts.push(itemCost);

        totalCost += itemCost.itemCost;

        if (!Number.isSafeInteger(totalCost)) {
            throw new Error("Invalid total build cost.");
        }
    }

    // Sort items by equipped slot
    itemCosts.sort(
        (first, second) => first.itemSlot - second.itemSlot
    );

    const equippedItemCount = equippedItems.length;

    const averageItemCost = equippedItemCount === 0
        ? 0
        : totalCost / equippedItemCount;

    return {
        totalCost: totalCost,
        averageItemCost: averageItemCost,
        equippedItemCount: equippedItemCount,
        remainingItemSlots: 6 - equippedItemCount,
        itemCosts: itemCosts
    };
}