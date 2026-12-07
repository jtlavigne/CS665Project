// Build database record
export interface BuildRecord {
    BuildID: number;
    BuildName: string;
    ChampionID: number;
    ChampionLevel: number;
    BuildDescription: string | null;
    Lane: string | null;
    DateCreated: string;
    DateModified: string;
}