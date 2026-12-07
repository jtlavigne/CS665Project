// Items excluded from standard equipment slots
const excludedItemIDs = [
    // Trinkets and special items
    3330, 3340, 3363, 3364, 3599, 3600,

    // Arena items
    3177, 3184, 2051, 3112, 2141,

    // Consumables and wards
    2003, 2031, 2055, 2138, 2139, 2140,

    // Jungle companions
    1101, 1102, 1103, 1105, 1106, 1107
];

// Non-purchasable equipment
const includedItemIDs = [
    3040,
    3042,
    3121,
    2530,
    3866,
    3867,
    2422
];

// Determine whether an item is selectable
export function isItemSelectable(
    itemID: number,
    purchasable: boolean,
    summonersRift: boolean
): boolean {

    // Exclude items unavailable on Summoner's Rift
    if (!summonersRift) {
        return false;
    }

    // Exclude alternate game-mode variants
    if (itemID >= 100000) {
        return false;
    }

    // Exclude special items
    if (excludedItemIDs.includes(itemID)) {
        return false;
    }

    // Include non-purchasable equipment
    if (includedItemIDs.includes(itemID)) {
        return true;
    }

    return purchasable;
}