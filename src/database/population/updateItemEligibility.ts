import { SQLiteDatabase } from "expo-sqlite";
import { isItemSelectable } from "../../services/dataDragon/itemEligibility";
import { ItemRecord } from "../../types/ItemRecord";

// Update eligibility using stored item data
export async function updateItemEligibility(db: SQLiteDatabase) {

    // Retrieve stored items
    const items = await db.getAllAsync<ItemRecord>(
        "SELECT * FROM Item;"
    );

    // Recalculate item eligibility
    for (const item of items) {

        const selectable = item.IsActive === 1 &&
            isItemSelectable(
                item.ItemID,
                item.Purchasable === 1,
                item.SummonersRift === 1
            );

        await db.runAsync(
            `UPDATE Item
            SET IsSelectable = ?
            WHERE ItemID = ?;`,
            [
                Number(selectable),
                item.ItemID
            ]
        );
    }

    console.log("Item eligibility update completed.");
}