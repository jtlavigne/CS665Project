
import {
    BuildEditorState
} from "./BuildEditorState";

export interface BuildPersistenceResult {
    buildID: number;
    build: BuildEditorState;
}
