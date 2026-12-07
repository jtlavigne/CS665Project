import { BuildDetails } from "./BuildDetails";
import { CalculatedBuildStats } from "./CalculatedBuildStats";

export interface CalculatedSavedBuild {
    details: BuildDetails;
    calculatedStats: CalculatedBuildStats;
}