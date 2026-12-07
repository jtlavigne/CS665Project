export const itemSchema = `
    CREATE TABLE IF NOT EXISTS Item (
        ItemID INTEGER PRIMARY KEY,
        ItemName TEXT NOT NULL,
        Description TEXT,
        PlainText TEXT,
        BaseCost INTEGER,
        TotalCost INTEGER,
        Purchasable INTEGER,
        SummonersRift INTEGER,
        ItemImage TEXT,
        IsActive INTEGER NOT NULL DEFAULT 1,
        IsSelectable INTEGER NOT NULL DEFAULT 0
    );
`;