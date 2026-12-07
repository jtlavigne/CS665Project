export const dataVersionSchema = `
    CREATE TABLE IF NOT EXISTS DataVersion (
        DataType TEXT PRIMARY KEY NOT NULL,
        Version TEXT NOT NULL,
        LastUpdated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`;