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

interface BuildStatRowProps {
    name: string;
    value: number;
    color?: string;
    decimals?: number;
    suffix?: string;
}

export default function BuildStatRow({
    name,
    value,
    color = colors.text,
    decimals = 2,
    suffix = ""
}: BuildStatRowProps) {

    const formattedValue = Number(
        value.toFixed(decimals)
    ).toLocaleString();

    return (
        <View style={styles.container}>
            <View style={[
                styles.indicator,
                { backgroundColor: color }
            ]} />

            <Text style={styles.name}>
                {name}
            </Text>

            <Text style={[
                styles.value,
                { color: color }
            ]}>
                {formattedValue}{suffix}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.sm,
    },
    indicator: {
        width: 4,
        height: 24,
        borderRadius: 2,
    },
    name: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.md,
    },
    value: {
        fontSize: fontSizes.md,
        fontWeight: "bold",
        fontVariant: ["tabular-nums"],
    },
});