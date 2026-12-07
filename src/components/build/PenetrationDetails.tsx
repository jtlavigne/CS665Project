
import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { CalculatedPenetration } from "../../types/CalculatedPenetration";

import BuildStatRow from "./BuildStatRow";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface PenetrationDetailsProps {
    stats: CalculatedPenetration;
}

export default function PenetrationDetails({
    stats
}: PenetrationDetailsProps) {

    return (
        <View style={styles.container}>

            {/* Physical penetration */}
            <View style={styles.section}>
                <Text style={[
                    styles.sectionTitle,
                    { color: colors.attackDamage }
                ]}>
                    Physical Penetration
                </Text>

                <BuildStatRow
                    name="Lethality"
                    value={stats.lethality}
                    color={colors.attackDamage}
                />

                <BuildStatRow
                    name="Armor Penetration"
                    value={stats.percentArmorPenetration}
                    suffix="%"
                    color={colors.attackDamage}
                />

                <Text style={styles.description}>
                    Percentage armor penetration ignores
                    a portion of the target's armor.
                    Lethality ignores a flat amount
                    of the remaining positive armor.
                </Text>
            </View>

            <View style={styles.divider} />

            {/* Magical penetration */}
            <View style={styles.section}>
                <Text style={[
                    styles.sectionTitle,
                    { color: colors.abilityPower }
                ]}>
                    Magical Penetration
                </Text>

                <BuildStatRow
                    name="Flat Magic Penetration"
                    value={stats.flatMagicPenetration}
                    color={colors.abilityPower}
                />

                <BuildStatRow
                    name="Magic Penetration"
                    value={stats.percentMagicPenetration}
                    suffix="%"
                    color={colors.abilityPower}
                />

                <Text style={styles.description}>
                    Percentage magic penetration ignores
                    a portion of the target's magic
                    resistance. Flat magic penetration
                    ignores a fixed amount of the
                    remaining positive resistance.
                </Text>
            </View>

            {/* Penetration calculation order */}
            <View style={styles.orderSection}>
                <Text style={styles.orderTitle}>
                    Penetration Order
                </Text>

                <View style={styles.orderStep}>
                    <Text style={styles.stepNumber}>
                        1
                    </Text>

                    <Text style={styles.stepText}>
                        Target resistance
                    </Text>
                </View>

                <View style={styles.orderStep}>
                    <Text style={styles.stepNumber}>
                        2
                    </Text>

                    <Text style={styles.stepText}>
                        Apply percentage penetration
                    </Text>
                </View>

                <View style={styles.orderStep}>
                    <Text style={styles.stepNumber}>
                        3
                    </Text>

                    <Text style={styles.stepText}>
                        Apply flat penetration
                    </Text>
                </View>

                <View style={styles.orderStep}>
                    <Text style={styles.stepNumber}>
                        4
                    </Text>

                    <Text style={styles.stepText}>
                        Calculate effective resistance
                    </Text>
                </View>
            </View>

            <Text style={styles.note}>
                Penetration does not directly reduce
                the target's displayed resistance.
                Resistance reduction effects and
                conditional item passives are not
                included in this breakdown.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.md
    },
    section: {
        gap: spacing.sm
    },
    sectionTitle: {
        fontSize: fontSizes.lg,
        fontWeight: "600"
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border
    },
    orderSection: {
        backgroundColor: colors.surfaceElevated,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.sm
    },
    orderTitle: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    orderStep: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm
    },
    stepNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.border,
        color: colors.primary,
        textAlign: "center",
        lineHeight: 24,
        fontSize: fontSizes.sm,
        fontWeight: "600"
    },
    stepText: {
        flex: 1,
        color: colors.text,
        fontSize: fontSizes.sm
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    }
});
