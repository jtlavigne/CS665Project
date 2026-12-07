
export type BuildLane =
    | "Top"
    | "Jungle"
    | "Mid"
    | "ADC"
    | "Support";

export interface BuildMetadata {
    buildName: string;
    buildDescription: string;
    lane: BuildLane | null;
}
