import { BuildRecord } from "./BuildRecord";
import { ChampionRecord } from "./ChampionRecord";
import { EquippedItem } from "./EquippedItem";

// Complete saved build information
export interface BuildDetails {
    build: BuildRecord;
    champion: ChampionRecord;
    items: EquippedItem[];
}