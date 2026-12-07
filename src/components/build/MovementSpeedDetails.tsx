
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { CalculatedMovementSpeed } from "../../types/CalculatedMoveSpeed";

import BuildStatRow from "./BuildStatRow";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface MovementSpeedDetailsProps {
    stats: CalculatedMovementSpeed;
}

export default function MovementSpeedDetails({
    stats
}: MovementSpeedDetailsProps) {

    const adjustment =
        stats.movementSpeed - stats.rawMovementSpeed;

    const adjustmentColor =
        adjustment < 0
            ? colors.warning
            : adjustment > 0
                ? colors.success
                : colors.textMuted;

    return (
        <View style={styles.container}>

            {/* Primary movement speed values */}
            <View style={styles.summary}>
                <View style={styles.summaryColumn}>
                    <Text style={styles.label}>
                        Effective Speed
                    </Text>

                    <Text style={styles.movementSpeedValue}>
                        {Number(
                            stats.movementSpeed.toFixed(2)
                        ).toLocaleString()}
                    </Text>
                </View>

                <View style={styles.summaryColumn}>
                    <Text style={styles.label}>
                        Raw Speed
                    </Text>

                    <Text style={styles.summaryValue}>
                        {Number(
                            stats.rawMovementSpeed.toFixed(2)
                        ).toLocaleString()}
                    </Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Detailed movement speed statistics */}
            <BuildStatRow
                name="Base Movement Speed"
                value={stats.baseMovementSpeed}
                color={colors.movementSpeed}
            />

            <BuildStatRow
                name="Flat Movement Speed Bonus"
                value={stats.flatBonusMovementSpeed}
            />

            <BuildStatRow
                name="Percentage Movement Speed Bonus"
                value={stats.percentBonusMovementSpeed}
                suffix="%"
            />

            <BuildStatRow
                name="Raw Movement Speed"
                value={stats.rawMovementSpeed}
            />

            <BuildStatRow
                name="Soft Cap Adjustment"
                value={adjustment}
                color={adjustmentColor}
            />

            <BuildStatRow
                name="Effective Movement Speed"
                value={stats.movementSpeed}
                color={colors.movementSpeed}
            />

            <BuildStatRow
                name="Net Movement Speed Bonus"
                value={stats.bonusMovementSpeed}
                color={colors.success}
            />

            {/* Movement speed soft cap information */}
            {stats.isSoftCapped && (
                <View style={styles.warning}>
                    <Text style={styles.warningTitle}>
                        Movement Speed Soft Cap Applied
                    </Text>

                    <Text style={styles.warningText}>
                        {adjustment < 0
                            ? `${Math.abs(adjustment).toFixed(2)} movement speed was reduced by soft caps.`
                            : `${adjustment.toFixed(2)} movement speed was restored by the lower soft cap.`
                        }
                    </Text>
                </View>
            )}

            <View style={styles.divider} />

            {/* Movement speed soft cap rules */}
            <Text style={styles.sectionTitle}>
                Movement Speed Rules
            </Text>

            <View style={styles.ruleRow}>
                <Text style={styles.ruleLabel}>
                    Below 220
                </Text>

                <Text style={styles.ruleValue}>
                    Lower soft cap
                </Text>
            </View>

            <View style={styles.ruleRow}>
                <Text style={styles.ruleLabel}>
                    220 - 415
                </Text>

                <Text style={styles.ruleValue}>
                    100% effectiveness
                </Text>
            </View>

            <View style={styles.ruleRow}>
                <Text style={styles.ruleLabel}>
                    415 - 490
                </Text>

                <Text style={styles.ruleValue}>
                    80% marginal effectiveness
                </Text>
            </View>

            <View style={styles.ruleRow}>
                <Text style={styles.ruleLabel}>
                    Above 490
                </Text>

                <Text style={styles.ruleValue}>
                    50% marginal effectiveness
                </Text>
            </View>

            <Text style={styles.note}>
                Movement speed includes unconditional item
                bonuses. Champion abilities, temporary
                effects and conditional item passives are
                not included.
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
    movementSpeedValue: {
        color: colors.movementSpeed,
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
    sectionTitle: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    ruleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm
    },
    ruleLabel: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
    },
    ruleValue: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.sm,
        textAlign: "right"
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
