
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

interface EffectiveHealthDetailsProps {
    health: number;
    physicalResistance: CalculatedResistance;
    magicalResistance: CalculatedResistance;
}

export default function EffectiveHealthDetails({
    health,
    physicalResistance,
    magicalResistance
}: EffectiveHealthDetailsProps) {

    const physicalHealth =
        physicalResistance.effectiveHealth;

    const magicalHealth =
        magicalResistance.effectiveHealth;

    const trueHealth = health;

    const maximumHealth = Math.max(
        1,
        physicalHealth,
        magicalHealth,
        trueHealth
    );

    const effectiveHealthValues = [
        {
            name: "Physical Effective Health",
            value: physicalHealth,
            color: colors.armor
        },
        {
            name: "Magical Effective Health",
            value: magicalHealth,
            color: colors.magicResistance
        },
        {
            name: "True Damage Effective Health",
            value: trueHealth,
            color: colors.health
        }
    ];

    return (
        <View style={styles.container}>

            <BuildStatRow
                name="Total Health"
                value={health}
                color={colors.health}
            />

            <View style={styles.divider} />

            {/* Effective health comparison */}
            {effectiveHealthValues.map(stat => (
                <View
                    key={stat.name}
                    style={styles.healthSection}
                >
                    <Text style={styles.label}>
                        {stat.name}
                    </Text>

                    <Text style={[
                        styles.healthValue,
                        { color: stat.color }
                    ]}>
                        {Number(
                            stat.value.toFixed(2)
                        ).toLocaleString()}
                    </Text>

                    <View style={styles.progressTrack}>
                        <View style={[
                            styles.progressFill,
                            {
                                width: `${
                                    Math.max(
                                        0,
                                        stat.value /
                                        maximumHealth * 100
                                    )
                                }%`,
                                backgroundColor: stat.color
                            }
                        ]} />
                    </View>

                    <Text style={styles.multiplier}>
                        {health > 0
                            ? (
                                stat.value / health
                            ).toFixed(2)
                            : "0.00"
                        }x total health
                    </Text>
                </View>
            ))}

            <View style={styles.divider} />

            {/* Additional effective health */}
            <BuildStatRow
                name="Additional Physical EHP"
                value={physicalHealth - health}
                color={colors.armor}
            />

            <BuildStatRow
                name="Additional Magical EHP"
                value={magicalHealth - health}
                color={colors.magicResistance}
            />

            <Text style={styles.note}>
                Effective health represents survivability
                against a single damage type. Physical
                and magical effective health should not
                be added together.
            </Text>

            <Text style={styles.note}>
                Shields, healing, regeneration, enemy
                penetration and conditional damage
                modifiers are not included.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm
    },
    healthSection: {
        gap: spacing.xs,
        marginVertical: spacing.sm
    },
    label: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm
    },
    healthValue: {
        fontSize: fontSizes.xxl,
        fontWeight: "700",
        fontVariant: ["tabular-nums"]
    },
    progressTrack: {
        height: 12,
        backgroundColor: colors.border,
        borderRadius: borderRadius.md,
        overflow: "hidden"
    },
    progressFill: {
        height: "100%",
        borderRadius: borderRadius.md
    },
    multiplier: {
        color: colors.textMuted,
        fontSize: fontSizes.sm
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        marginVertical: spacing.xs
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
