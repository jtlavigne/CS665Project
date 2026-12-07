
import { BuildLane } from "../types/BuildMetadata";

export const maximumBuildNameLength = 80;

export const maximumBuildDescriptionLength = 1000;

export const buildLanes: readonly BuildLane[] = [
    "Top",
    "Jungle",
    "Mid",
    "ADC",
    "Support"
];
