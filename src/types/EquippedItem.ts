import { ItemRecord } from "./ItemRecord";
import { ItemStatRecord } from "./ItemStatRecord";

// Equipped item and its associated stats
export interface EquippedItem {
    itemSlot: number;
    item: ItemRecord;
    stats: ItemStatRecord[];
}