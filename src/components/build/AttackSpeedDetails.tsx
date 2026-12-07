
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { CalculatedAttackSpeed } from "../../types/CalculatedAttackSpeed";

import BuildStatRow from "./BuildStatRow";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface AttackSpeedDetailsProps {
    stats: CalculatedAttackSpeed;
}

export default function AttackSpeedDetails({
    stats
}: AttackSpeedDetailsProps) {

    const capUtilization = Math.max(
        0,
        Math.min(
            100,
            (stats.attackSpeed / stats.attackSpeedCap) * 100
        )
    );

    const lostAttackSpeed = Math.max(
        0,
        stats.uncappedAttackSpeed - stats.attackSpeed
    );

    return (
        <View style={styles.container}>

            {/* Primary attack speed values */}
            <View style={styles.summary}>
                <View style={styles.summaryColumn}>
                    <Text style={styles.label}>
                        Attacks per Second
                    </Text>

                    <Text style={styles.attackSpeedValue}>
                        {stats.attackSpeed.toFixed(3)}
                    </Text>
                </View>

                <View style={styles.summaryColumn}>
                    <Text style={styles.label}>
                        Attack Interval
                    </Text>

                    <Text style={styles.summaryValue}>
                        {stats.attackInterval.toFixed(3)} s
                    </Text>
                </View>
            </View>

            {/* Attack speed cap utilization */}
            <View style={styles.capSection}>
                <Text style={styles.label}>
                    Attack Speed Cap Utilization
                </Text>

                <View style={styles.progressTrack}>
                    <View
                        style={[
                            styles.progressFill,
                            {
                                width: `${capUtilization}%`,
                                backgroundColor: stats.isCapped
                                    ? colors.warning
                                    : colors.primary
                            }
                        ]}
                    />
                </View>

                <View style={styles.capLabels}>
                    <Text style={styles.secondaryText}>
                        {capUtilization.toFixed(1)}%
                    </Text>

                    <Text style={styles.secondaryText}>
                        Cap: {stats.attackSpeedCap}
                    </Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Detailed attack speed statistics */}
            <BuildStatRow
                name="Base Attack Speed"
                value={stats.baseAttackSpeed}
                decimals={3}
                color={colors.attackSpeed}
            />

            <BuildStatRow
                name="Attack Speed Ratio"
                value={stats.attackSpeedRatio}
                decimals={3}
                color={colors.attackSpeed}
            />

            <BuildStatRow
                name="Level Bonus"
                value={stats.levelBonusAttackSpeed}
                suffix="%"
            />

            <BuildStatRow
                name="Item Bonus"
                value={stats.itemBonusAttackSpeed}
                suffix="%"
            />

            <BuildStatRow
                name="Total Bonus Attack Speed"
                value={stats.totalBonusAttackSpeed}
                suffix="%"
                color={colors.attackSpeed}
            />

            <BuildStatRow
                name="Uncapped Attack Speed"
                value={stats.uncappedAttackSpeed}
                decimals={3}
            />

            <BuildStatRow
                name="Attack Speed Cap"
                value={stats.attackSpeedCap}
                decimals={3}
            />

            {/* Attack speed cap warning */}
            {stats.isCapped && (
                <View style={styles.warning}>
                    <Text style={styles.warningTitle}>
                        Attack Speed Capped
                    </Text>

                    <Text style={styles.warningText}>
                        {lostAttackSpeed.toFixed(3)} attacks
                        per second exceed the current
                        attack speed cap.
                    </Text>
                </View>
            )}

            <Text style={styles.note}>
                Champion abilities and conditional item
                effects are not included.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm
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
    attackSpeedValue: {
        color: colors.attackSpeed,
        fontSize: fontSizes.xxl,
        fontWeight: "700",
        fontVariant: ["tabular-nums"]
    },
    summaryValue: {
        color: colors.text,
        fontSize: fontSizes.xxl,
        fontWeight: "700",
        fontVariant: ["tabular-nums"]
    },
    capSection: {
        gap: spacing.sm,
        marginVertical: spacing.sm
    },
    progressTrack: {
        height: 8,
        backgroundColor: colors.border,
        borderRadius: borderRadius.md,
        overflow: "hidden"
    },
    progressFill: {
        height: "100%",
        borderRadius: borderRadius.md
    },
    capLabels: {
        flexDirection: "row",
        justifyContent: "space-between"
    },
    secondaryText: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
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
        color: colors.warning,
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
