import { Item } from "../../types/Item";

// Retrieve item data from Data Dragon
export async function getItems(version: string): Promise<[string, Item][]> {
    const itemURL = `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`;

    const response = await fetch(itemURL);

    if (!response.ok) {
        throw new Error("Failed to retrieve item data.");
    }

    const items: { data: Record<string, Item> } = await response.json();

    return Object.entries(items.data);
}