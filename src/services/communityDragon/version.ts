// Convert a Data Dragon version to a CommunityDragon patch version
export function getCommunityDragonVersion(
    dataDragonVersion: string
): string {
    const versionParts = dataDragonVersion.split(".");

    if (
        versionParts.length !== 3 ||
        versionParts.some(part => !/^\d+$/.test(part))
    ) {
        throw new Error(
            `Invalid Data Dragon version: ${dataDragonVersion}`
        );
    }

    return `${versionParts[0]}.${versionParts[1]}`;
}