
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { CalculatedResistance } from "../../types/CalculatedResistance";

import BuildStatRow from "./BuildStatRow";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ResistanceDetailsProps {
    title: string;
    resistanceName: string;
    stats: CalculatedResistance;
    color: string;
}

export default function ResistanceDetails({
    title,
    resistanceName,
    stats,
    color
}: ResistanceDetailsProps) {

    const damageReduction =
        (1 - stats.damageMultiplier) * 100;

    const damageTaken =
        stats.damageMultiplier * 100;

    const reductionProgress = Math.max(
        0,
        Math.min(100, damageReduction)
    );

    return (
        <View style={styles.container}>

            <Text style={[
                styles.title,
                { color: color }
            ]}>
                {title}
            </Text>

            {/* Primary resistance values */}
            <View style={styles.summary}>
                <View style={styles.summaryColumn}>
                    <Text style={styles.label}>
                        {resistanceName}
                    </Text>

                    <Text style={[
                        styles.summaryValue,
                        { color: color }
                    ]}>
                        {Number(
                            stats.resistance.toFixed(2)
                        ).toLocaleString()}
                    </Text>
                </View>

                <View style={styles.summaryColumn}>
                    <Text style={styles.label}>
                        Damage Reduction
                    </Text>

                    <Text style={[
                        styles.summaryValue,
                        {
                            color: damageReduction < 0
                                ? colors.error
                                : color
                        }
                    ]}>
                        {Number(
                            damageReduction.toFixed(2)
                        )}%
                    </Text>
                </View>
            </View>

            {/* Damage reduction indicator */}
            <View style={styles.progressTrack}>
                <View style={[
                    styles.progressFill,
                    {
                        width: `${reductionProgress}%`,
                        backgroundColor: color
                    }
                ]} />
            </View>

            <View style={styles.divider} />

            {/* Detailed resistance statistics */}
            <BuildStatRow
                name={resistanceName}
                value={stats.resistance}
                color={color}
            />

            <BuildStatRow
                name="Damage Reduction"
                value={damageReduction}
                suffix="%"
                color={
                    damageReduction < 0
                        ? colors.error
                        : color
                }
            />

            <BuildStatRow
                name="Damage Taken"
                value={damageTaken}
                suffix="%"
            />

            <BuildStatRow
                name="Damage Multiplier"
                value={stats.damageMultiplier}
                decimals={4}
                suffix="x"
            />

            <BuildStatRow
                name="Effective Health"
                value={stats.effectiveHealth}
                color={color}
            />

            {/* Negative resistance warning */}
            {stats.resistance < 0 && (
                <View style={styles.warning}>
                    <Text style={styles.warningTitle}>
                        Negative Resistance
                    </Text>

                    <Text style={styles.warningText}>
                        Incoming damage is increased by{" "}
                        {Math.abs(
                            damageReduction
                        ).toFixed(2)}%.
                    </Text>
                </View>
            )}

            <Text style={styles.note}>
                Calculated using the build's current
                resistance before enemy penetration
                or resistance reduction.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm
    },
    title: {
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },
    summary: {
        flexDirection: "row",
        gap: spacing.md
    },
    summaryColumn: {
        flex: 1,
        gap: spacing.xs
    },
    label: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
    },
    summaryValue: {
        fontSize: fontSizes.xxl,
        fontWeight: "700",
        fontVariant: ["tabular-nums"]
    },
    progressTrack: {
        height: 8,
        backgroundColor: colors.border,
        borderRadius: borderRadius.md,
        overflow: "hidden",
        marginVertical: spacing.sm
    },
    progressFill: {
        height: "100%",
        borderRadius: borderRadius.md
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        marginVertical: spacing.xs
    },
    warning: {
        backgroundColor: colors.surfaceElevated,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.xs
    },
    warningTitle: {
        color: colors.error,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    warningText: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
