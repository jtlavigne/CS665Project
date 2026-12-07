
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface SettingsRowProps {
    label: string;
    value: string | number;
    valueColor?: string;
}

export default function SettingsRow({
    label,
    value,
    valueColor = colors.text
}: SettingsRowProps) {

    return (
        <View style={styles.container}>

            <Text style={styles.label}>
                {label}
            </Text>

            <Text style={[
                styles.value,
                { color: valueColor }
            ]}>
                {typeof value === "number"
                    ? value.toLocaleString()
                    : value}
            </Text>

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.xs
    },

    label: {
        flex: 1,
        color: colors.textSecondary,
        fontSize: fontSizes.md
    },

    value: {
        flexShrink: 1,
        fontSize: fontSizes.md,
        fontWeight: "500",
        textAlign: "right"
    }
});
