import GameImage from "../common/GameImage";

import { getItemImageURL } from "../../services/dataDragon/images";
import { imageSizes } from "../../theme/theme";
import { ItemRecord } from "../../types/ItemRecord";

interface ItemImageProps {
    item: ItemRecord;
    version: string;
    size?: number;
}

export default function ItemImage({
    item,
    version,
    size = imageSizes.item
}: ItemImageProps) {

    const imageURL = item.ItemImage
        ? getItemImageURL(
            version,
            item.ItemImage
        )
        : null;

    return (
        <GameImage
            imageURL={imageURL}
            size={size}
        />
    );
}