
import { ComponentProps } from "react";

import {
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Card from "../common/Card";

import { BuildLane } from "../../types/BuildMetadata";

import {
    buildLanes
} from "../../constants/buildMetadataRules";

import {
    borderRadius,
    colors,
    fontSizes,
    iconSizes,
    spacing
} from "../../theme/theme";

interface LaneSelectorProps {
    value: BuildLane | null;
    onChange: (lane: BuildLane | null) => void;
    disabled?: boolean;
}

type LaneIcon = ComponentProps<typeof Ionicons>["name"];

const laneIcons: Record<BuildLane, LaneIcon> = {
    Top: "shield-outline",
    Jungle: "leaf-outline",
    Mid: "flash-outline",
    ADC: "locate-outline",
    Support: "heart-outline"
};

export default function LaneSelector({
    value,
    onChange,
    disabled = false
}: LaneSelectorProps) {

    const laneOptions: (BuildLane | null)[] = [
        ...buildLanes,
        null
    ];

    const firstRow = laneOptions.slice(0, 3);
    const secondRow = laneOptions.slice(3, 6);

    function renderLane(lane: BuildLane | null) {

        const isSelected = value === lane;

        const label = lane ?? "None";

        const icon: LaneIcon = lane
            ? laneIcons[lane]
            : "remove-outline";

        const color = isSelected
            ? colors.primary
            : colors.textSecondary;

        return (
            <Pressable
                key={label}
                disabled={disabled}
                onPress={() => onChange(lane)}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{
                    checked: isSelected,
                    disabled: disabled
                }}
                style={({ pressed }) => [
                    styles.laneButton,
                    isSelected && styles.selected,
                    pressed && styles.pressed,
                    disabled && styles.disabled
                ]}
            >

                <Ionicons
                    name={icon}
                    size={iconSizes.lg}
                    color={color}
                />

                <Text style={[
                    styles.laneText,
                    { color: color },
                    isSelected && styles.selectedText
                ]}>
                    {label}
                </Text>

            </Pressable>
        );
    }

    return (
        <Card>

            <Text style={styles.label}>
                Lane
            </Text>

            <View style={styles.grid}>

                <View style={styles.row}>
                    {firstRow.map(renderLane)}
                </View>

                <View style={styles.row}>
                    {secondRow.map(renderLane)}
                </View>

            </View>

            <Text style={styles.description}>
                Optional. Does not restrict champion or
                item selection.
            </Text>

        </Card>
    );
}

const styles = StyleSheet.create({
    label: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },
    grid: {
        gap: spacing.sm
    },
    row: {
        flexDirection: "row",
        gap: spacing.sm
    },
    laneButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.sm,
        gap: spacing.sm,
        minHeight: 72
    },
    selected: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primary
    },
    pressed: {
        backgroundColor: colors.surfaceElevated
    },
    laneText: {
        fontSize: fontSizes.sm,
        fontWeight: "500"
    },
    selectedText: {
        fontWeight: "600"
    },
    description: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },
    disabled: {
        opacity: 0.5
    }
});
