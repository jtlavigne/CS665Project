import { Pressable, StyleSheet, Text } from "react-native";

import ChampionImage from "./ChampionImage";

import { ChampionRecord } from "../../types/ChampionRecord";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ChampionCardProps {
    champion: ChampionRecord;
    version: string;
    imageSize: number;
    onPress: (champion: ChampionRecord) => void;
}

export default function ChampionCard({
    champion,
    version,
    imageSize,
    onPress
}: ChampionCardProps) {
    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && styles.pressed
            ]}
            onPress={() => onPress(champion)}
            accessibilityRole="button"
            accessibilityLabel={champion.ChampionName}
        >
            <ChampionImage
                champion={champion}
                version={version}
                size={imageSize}
            />

            <Text
                style={styles.name}
                numberOfLines={1}
            >
                {champion.ChampionName}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.sm,
        alignItems: "center",
        gap: spacing.sm,
    },
    pressed: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primary,
        opacity: 0.8,
    },
    name: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "500",
        textAlign: "center",
        width: "100%",
    },
});