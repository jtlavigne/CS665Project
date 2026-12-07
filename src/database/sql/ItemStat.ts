export const itemStatSchema = `
    CREATE TABLE IF NOT EXISTS ItemStat (
        ItemID INTEGER NOT NULL,
        StatID INTEGER NOT NULL,
        ModifierType TEXT NOT NULL,
        StatValue REAL NOT NULL,

        PRIMARY KEY (ItemID, StatID, ModifierType),

        FOREIGN KEY (ItemID) REFERENCES Item(ItemID)
            ON DELETE CASCADE,
        FOREIGN KEY (StatID) REFERENCES Stat(StatID)
    );
`;