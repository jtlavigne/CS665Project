import { ChampionRecord } from "./ChampionRecord";
import { EquippedItem } from "./EquippedItem";

export interface BuildEditorState {
    buildID: number | null;
    buildName: string;
    buildDescription: string;
    lane: string | null;
    champion: ChampionRecord | null;
    championLevel: number;
    items: EquippedItem[];
}