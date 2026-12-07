import { SQLiteDatabase } from "expo-sqlite";
import { Champion } from "../../types/Champion";

// Populate the Champion table
export async function populateChampions(db: SQLiteDatabase, champions: Champion[]) {
    for (const champion of champions) {
        await db.runAsync(
            // Insert or update champion data based on Data Dragon values
            `INSERT INTO Champion (
                ChampionID,
                ChampionAssetID,
                ChampionName,
                ChampionTitle,
                ChampionBlurb,
                ResourceType,
                ChampionImage,
                Health,
                Mana,
                HealthRegen,
                ManaRegen,
                AD,
                Armor,
                MagicResist,
                AttackSpeed,
                AttackRange,
                MovementSpeed,
                CritChance,
                HealthGrowth,
                ManaGrowth,
                HealthRegenGrowth,
                ManaRegenGrowth,
                ADGrowth,
                ArmorGrowth,
                MagicResistGrowth,
                AttackSpeedGrowth,
                CritChanceGrowth
            ) VALUES (
                ?, ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?, ?
            )
            ON CONFLICT(ChampionID) DO UPDATE SET
                ChampionAssetID = excluded.ChampionAssetID,
                ChampionName = excluded.ChampionName,
                ChampionTitle = excluded.ChampionTitle,
                ChampionBlurb = excluded.ChampionBlurb,
                ResourceType = excluded.ResourceType,
                ChampionImage = excluded.ChampionImage,
                Health = excluded.Health,
                Mana = excluded.Mana,
                HealthRegen = excluded.HealthRegen,
                ManaRegen = excluded.ManaRegen,
                AD = excluded.AD,
                Armor = excluded.Armor,
                MagicResist = excluded.MagicResist,
                AttackSpeed = excluded.AttackSpeed,
                AttackRange = excluded.AttackRange,
                MovementSpeed = excluded.MovementSpeed,
                CritChance = excluded.CritChance,
                HealthGrowth = excluded.HealthGrowth,
                ManaGrowth = excluded.ManaGrowth,
                HealthRegenGrowth = excluded.HealthRegenGrowth,
                ManaRegenGrowth = excluded.ManaRegenGrowth,
                ADGrowth = excluded.ADGrowth,
                ArmorGrowth = excluded.ArmorGrowth,
                MagicResistGrowth = excluded.MagicResistGrowth,
                AttackSpeedGrowth = excluded.AttackSpeedGrowth,
                CritChanceGrowth = excluded.CritChanceGrowth;`,
            [
                Number(champion.key),
                champion.id,
                champion.name,
                champion.title,
                champion.blurb,
                champion.partype,
                champion.image.full,
                champion.stats.hp,
                champion.stats.mp,
                champion.stats.hpregen,
                champion.stats.mpregen,
                champion.stats.attackdamage,
                champion.stats.armor,
                champion.stats.spellblock,
                champion.stats.attackspeed,
                champion.stats.attackrange,
                champion.stats.movespeed,
                champion.stats.crit,
                champion.stats.hpperlevel,
                champion.stats.mpperlevel,
                champion.stats.hpregenperlevel,
                champion.stats.mpregenperlevel,
                champion.stats.attackdamageperlevel,
                champion.stats.armorperlevel,
                champion.stats.spellblockperlevel,
                champion.stats.attackspeedperlevel,
                champion.stats.critperlevel
            ]
        );
    }

    console.log("Champion population completed.");
}