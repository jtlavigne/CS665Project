
import {
    Fragment
} from "react";

import {
    StyleSheet,
    View
} from "react-native";

import { StatBreakdown } from "../../types/StatBreakdown";

import StatBreakdownHeader from "./StatBreakdownHeader";
import StatBreakdownRow from "./StatBreakdownRow";

import {
    colors
} from "../../theme/theme";

export interface StatBreakdownEntry {
    name: string;
    breakdown: StatBreakdown;
    color?: string;
    decimals?: number;
    suffix?: string;
}

interface StatBreakdownListProps {
    stats: StatBreakdownEntry[];
}

export default function StatBreakdownList({
    stats
}: StatBreakdownListProps) {

    if (stats.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            <StatBreakdownHeader />

            {stats.map((stat, index) => (
                <Fragment key={stat.name}>
                    <StatBreakdownRow
                        name={stat.name}
                        breakdown={stat.breakdown}
                        color={stat.color}
                        decimals={stat.decimals}
                        suffix={stat.suffix}
                    />

                    {index < stats.length - 1 && (
                        <View style={styles.divider} />
                    )}
                </Fragment>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%"
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border
    }
});
