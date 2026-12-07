const versionURL = "https://ddragon.leagueoflegends.com/api/versions.json";

// Get the latest League of Legends version
export async function getLatestVersion(): Promise<string> {
    const response = await fetch(versionURL);

    if (!response.ok) {
        throw new Error("Failed to retrieve Data Dragon versions.");
    }

    const versions: string[] = await response.json();

    if (!versions.length) {
        throw new Error("No versions found.");
    }

    return versions[0];
}