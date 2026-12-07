import { CreateBuildItemInput } from "./CreateBuildItemInput";

// Input for creating a new build
export interface CreateBuildInput {
    buildName: string;
    championID: number;
    championLevel: number;
    buildDescription?: string;
    lane?: string;
    items: CreateBuildItemInput[];
}