import { Champion } from "../../types/Champion";

// Retrieve champion data from Data Dragon
export async function getChampions(version: string): Promise<Champion[]> {
    const championURL = `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion.json`;

    const response = await fetch(championURL);

    if (!response.ok) {
        throw new Error("Failed to retrieve champion data.");
    }

    const champions: { data: Record<string, Champion> } = await response.json();

    return Object.values(champions.data);
}