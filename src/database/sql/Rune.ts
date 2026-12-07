export const runeSchema = `
    CREATE TABLE IF NOT EXISTS Rune (
        RuneID INTEGER PRIMARY KEY,
        RuneKey TEXT NOT NULL UNIQUE,
        RuneName TEXT NOT NULL,
        RuneTreeID INTEGER NOT NULL,
        RuneTreeName TEXT NOT NULL,
        RuneSlot INTEGER NOT NULL CHECK(RuneSlot BETWEEN 0 AND 3),
        RuneIcon TEXT,
        RuneShortDescription TEXT,
        RuneLongDescription TEXT
    );
`;