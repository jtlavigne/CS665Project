import { CreateBuildInput } from "./CreateBuildInput";

export interface UpdateBuildInput extends CreateBuildInput {
    buildID: number;
}