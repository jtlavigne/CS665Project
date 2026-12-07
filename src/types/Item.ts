export interface ItemGold {
    base: number;
    total: number;
    purchasable: boolean;
}

export interface Item {
    name: string;
    description: string;
    plaintext: string;
    gold: ItemGold;
    image: {
        full: string;
    };
    maps: Record<string, boolean>;
    stats: Record<string, number>;
}