import { SQLiteDatabase } from "expo-sqlite";
import { isItemSelectable } from "../../services/dataDragon/itemEligibility";
import { Item } from "../../types/Item";

// Populate the Item table
export async function populateItems(db: SQLiteDatabase, items: [string, Item][]) {

    // Mark existing items as inactive
    await db.runAsync(
        "UPDATE Item SET IsActive = 0, IsSelectable = 0;"
    );

    // Insert or update current items
    for (const [id, item] of items) {
        await db.runAsync(
            `INSERT INTO Item (
                ItemID,
                ItemName,
                Description,
                PlainText,
                BaseCost,
                TotalCost,
                Purchasable,
                SummonersRift,
                ItemImage,
                IsActive,
                IsSelectable
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
            )
            ON CONFLICT(ItemID) DO UPDATE SET
                ItemName = excluded.ItemName,
                Description = excluded.Description,
                PlainText = excluded.PlainText,
                BaseCost = excluded.BaseCost,
                TotalCost = excluded.TotalCost,
                Purchasable = excluded.Purchasable,
                SummonersRift = excluded.SummonersRift,
                ItemImage = excluded.ItemImage,
                IsActive = excluded.IsActive,
                IsSelectable = excluded.IsSelectable;`,
            [
                Number(id),
                item.name,
                item.description,
                item.plaintext,
                item.gold.base,
                item.gold.total,
                Number(item.gold.purchasable),
                Number(item.maps["11"] === true),
                item.image.full,
                1,
                Number(isItemSelectable(
                    Number(id),
                    item.gold.purchasable,
                    item.maps["11"] === true
                ))
            ]
        );
    }

    console.log("Item population completed.");
}