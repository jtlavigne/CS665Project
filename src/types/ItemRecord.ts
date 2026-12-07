export interface ItemRecord {
    ItemID: number;
    ItemName: string;
    Description: string | null;
    PlainText: string | null;
    BaseCost: number | null;
    TotalCost: number | null;
    Purchasable: number | null;
    SummonersRift: number | null;
    ItemImage: string | null;
    IsActive: number;
    IsSelectable: number;
}