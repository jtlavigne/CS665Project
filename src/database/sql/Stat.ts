export const statSchema = `
    CREATE TABLE IF NOT EXISTS Stat (
        StatID INTEGER PRIMARY KEY,
        StatName TEXT NOT NULL UNIQUE
    );
`;