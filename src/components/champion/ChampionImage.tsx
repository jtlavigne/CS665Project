import GameImage from "../common/GameImage";

import { getChampionImageURL } from "../../services/dataDragon/images";
import { imageSizes } from "../../theme/theme";
import { ChampionRecord } from "../../types/ChampionRecord";

interface ChampionImageProps {
    champion: ChampionRecord;
    version: string;
    size?: number;
}

export default function ChampionImage({
    champion,
    version,
    size = imageSizes.champion
}: ChampionImageProps) {

    const imageURL = champion.ChampionImage
        ? getChampionImageURL(
            version,
            champion.ChampionImage
        )
        : null;

    return (
        <GameImage
            imageURL={imageURL}
            size={size}
        />
    );
}