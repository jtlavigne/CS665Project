import { ItemStatRecord } from "../types/ItemStatRecord";

export function formatItemStat(stat: ItemStatRecord): string {
    const value = Number(stat.StatValue.toFixed(2));

    if (stat.ModifierType === "Percent") {
        return `${value}% ${stat.StatName}`;
    }

    if (stat.ModifierType === "Multiplier") {
        return `${value}x ${stat.StatName}`;
    }

    return `${value} ${stat.StatName}`;
}