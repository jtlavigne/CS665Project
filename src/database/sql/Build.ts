export const buildSchema = `
    CREATE TABLE IF NOT EXISTS Build (
        BuildID INTEGER PRIMARY KEY AUTOINCREMENT,
        BuildName TEXT NOT NULL,
        ChampionID INTEGER NOT NULL,
        ChampionLevel INTEGER NOT NULL DEFAULT 18
            CHECK(ChampionLevel BETWEEN 1 AND 18),
        BuildDescription TEXT,
        Lane TEXT,
        DateCreated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        DateModified TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (ChampionID) REFERENCES Champion(ChampionID)
    );
`;