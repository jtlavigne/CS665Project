
import {
    StyleSheet,
    View
} from "react-native";

import BuildDescriptionInput from "./BuildDescriptionInput";
import BuildNameInput from "./BuildNameInput";
import LaneSelector from "./LaneSelector";

import {
    BuildMetadata
} from "../../types/BuildMetadata";

import {
    spacing
} from "../../theme/theme";

interface BuildMetadataFormProps {
    metadata: BuildMetadata;
    onChange: (metadata: BuildMetadata) => void;
    nameError?: string | null;
    descriptionError?: string | null;
    disabled?: boolean;
}

export default function BuildMetadataForm({
    metadata,
    onChange,
    nameError = null,
    descriptionError = null,
    disabled = false
}: BuildMetadataFormProps) {

    return (
        <View style={styles.container}>

            <BuildNameInput
                value={metadata.buildName}
                onChangeText={value => onChange({
                    ...metadata,
                    buildName: value
                })}
                error={nameError}
                disabled={disabled}
            />

            <LaneSelector
                value={metadata.lane}
                onChange={value => onChange({
                    ...metadata,
                    lane: value
                })}
                disabled={disabled}
            />

            <BuildDescriptionInput
                value={metadata.buildDescription}
                onChangeText={value => onChange({
                    ...metadata,
                    buildDescription: value
                })}
                error={descriptionError}
                disabled={disabled}
            />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.md
    }
});
