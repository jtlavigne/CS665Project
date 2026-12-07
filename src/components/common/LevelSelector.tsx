import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { Pressable, StyleSheet, Text, View } from "react-native";

import Card from "./Card";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface LevelSelectorProps {
    level: number;
    onLevelChange: (level: number) => void;
}

export default function LevelSelector({
    level,
    onLevelChange
}: LevelSelectorProps) {

    function changeLevel(value: number): void {
        const newLevel = Math.min(
            18,
            Math.max(1, Math.round(value))
        );

        onLevelChange(newLevel);
    }

    return (
        <Card>
            <View style={styles.header}>
                <Text style={styles.title}>
                    Champion Level
                </Text>

                <Text style={styles.level}>
                    {level}
                </Text>
            </View>

            <View style={styles.controls}>
                <Pressable
                    style={[
                        styles.button,
                        level === 1 && styles.disabled
                    ]}
                    disabled={level === 1}
                    onPress={() => changeLevel(level - 1)}
                    accessibilityLabel="Decrease champion level"
                    accessibilityRole="button"
                >
                    <Ionicons
                        name="remove"
                        size={20}
                        color={colors.primary}
                    />
                </Pressable>

                <Slider
                    style={styles.slider}
                    minimumValue={1}
                    maximumValue={18}
                    step={1}
                    value={level}
                    onValueChange={changeLevel}
                    minimumTrackTintColor={colors.primary}
                    maximumTrackTintColor={colors.border}
                    thumbTintColor={colors.primary}
                    accessibilityLabel="Champion level"
                />

                <Pressable
                    style={[
                        styles.button,
                        level === 18 && styles.disabled
                    ]}
                    disabled={level === 18}
                    onPress={() => changeLevel(level + 1)}
                    accessibilityLabel="Increase champion level"
                    accessibilityRole="button"
                >
                    <Ionicons
                        name="add"
                        size={20}
                        color={colors.primary}
                    />
                </Pressable>
            </View>

            <View style={styles.labels}>
                <Text style={styles.label}>
                    Level 1
                </Text>

                <Text style={styles.label}>
                    Level 18
                </Text>
            </View>
        </Card>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    title: {
        color: colors.text,
        fontSize: fontSizes.lg,
        fontWeight: "bold",
    },
    level: {
        color: colors.primary,
        fontSize: fontSizes.xxl,
        fontWeight: "bold",
    },
    controls: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
    },
    slider: {
        flex: 1,
        height: 40,
    },
    button: {
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceElevated,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    disabled: {
        opacity: 0.35,
    },
    labels: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    label: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
});