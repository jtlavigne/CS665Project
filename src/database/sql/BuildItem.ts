export const buildItemSchema = `
    CREATE TABLE IF NOT EXISTS BuildItem (
        BuildID INTEGER NOT NULL,
        ItemSlot INTEGER NOT NULL CHECK(ItemSlot BETWEEN 1 AND 6),
        ItemID INTEGER NOT NULL,

        PRIMARY KEY (BuildID, ItemSlot),

        FOREIGN KEY (BuildID) REFERENCES Build(BuildID)
            ON DELETE CASCADE,
        FOREIGN KEY (ItemID) REFERENCES Item(ItemID)
    );
`;