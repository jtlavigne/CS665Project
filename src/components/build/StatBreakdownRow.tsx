
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { StatBreakdown } from "../../types/StatBreakdown";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface StatBreakdownRowProps {
    name: string;
    breakdown: StatBreakdown;
    color?: string;
    decimals?: number;
    suffix?: string;
}

export default function StatBreakdownRow({
    name,
    breakdown,
    color = colors.text,
    decimals = 2,
    suffix = ""
}: StatBreakdownRowProps) {

    function formatValue(value: number): string {
        const roundedValue = Number(
            value.toFixed(decimals)
        );

        return roundedValue.toLocaleString(
            "en-US",
            {
                maximumFractionDigits: decimals
            }
        ) + suffix;
    }

    function formatBonus(value: number): string {
        const roundedValue = Number(
            value.toFixed(decimals)
        );

        if (roundedValue > 0) {
            return "+" + formatValue(value);
        }

        return formatValue(value);
    }

    const roundedBonus = Number(
        breakdown.bonusValue.toFixed(decimals)
    );

    const bonusColor =
        roundedBonus > 0
            ? colors.success
            : roundedBonus < 0
                ? colors.error
                : colors.textMuted;

    return (
        <View
            style={styles.container}
            accessible={true}
            accessibilityLabel={
                `${name}, ` +
                `base ${formatValue(breakdown.baseValue)}, ` +
                `bonus ${formatBonus(breakdown.bonusValue)}, ` +
                `total ${formatValue(breakdown.totalValue)}`
            }
        >
            <View style={styles.nameColumn}>
                <View
                    style={[
                        styles.indicator,
                        { backgroundColor: color }
                    ]}
                />

                <Text style={styles.name}>
                    {name}
                </Text>
            </View>

            <Text style={styles.baseValue}>
                {formatValue(breakdown.baseValue)}
            </Text>

            <Text
                style={[
                    styles.bonusValue,
                    { color: bonusColor }
                ]}
            >
                {formatBonus(breakdown.bonusValue)}
            </Text>

            <Text style={styles.totalValue}>
                {formatValue(breakdown.totalValue)}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: spacing.sm,
        gap: spacing.xs
    },
    nameColumn: {
        flex: 1.6,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs
    },
    indicator: {
        width: 3,
        height: 14,
        borderRadius: 2
    },
    name: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.sm
    },
    baseValue: {
        flex: 1,
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        textAlign: "right",
        fontVariant: ["tabular-nums"]
    },
    bonusValue: {
        flex: 1,
        fontSize: fontSizes.sm,
        textAlign: "right",
        fontVariant: ["tabular-nums"]
    },
    totalValue: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.sm,
        fontWeight: "600",
        textAlign: "right",
        fontVariant: ["tabular-nums"]
    }
});
