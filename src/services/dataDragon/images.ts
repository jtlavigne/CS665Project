const imageURL = "https://ddragon.leagueoflegends.com/cdn";

export function getChampionImageURL(
    version: string,
    filename: string
): string {
    return `${imageURL}/${version}/img/champion/${filename}`;
}

export function getItemImageURL(
    version: string,
    filename: string
): string {
    return `${imageURL}/${version}/img/item/${filename}`;
}

export function getChampionSplashURL(
    championAssetID: string,
    skinNumber: number = 0
): string {
    return `${imageURL}/img/champion/splash/${championAssetID}_${skinNumber}.jpg`;
}

export function getChampionLoadingURL(
    championAssetID: string,
    skinNumber: number = 0
): string {
    return `${imageURL}/img/champion/loading/${championAssetID}_${skinNumber}.jpg`;
}