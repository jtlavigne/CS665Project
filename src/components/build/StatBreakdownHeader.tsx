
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

export default function StatBreakdownHeader() {
    return (
        <View style={styles.container}>
            <Text style={styles.nameColumn}>
                Statistic
            </Text>

            <Text style={styles.valueColumn}>
                Base
            </Text>

            <Text style={styles.valueColumn}>
                Bonus
            </Text>

            <Text style={styles.valueColumn}>
                Total
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        gap: spacing.xs
    },
    nameColumn: {
        flex: 1.6,
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        fontWeight: "500"
    },
    valueColumn: {
        flex: 1,
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
        fontWeight: "500",
        textAlign: "right"
    }
});
