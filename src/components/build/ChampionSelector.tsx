import {
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ChampionImage from "../champion/ChampionImage";

import { ChampionRecord } from "../../types/ChampionRecord";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ChampionSelectorProps {
    champion: ChampionRecord | null;
    version: string;
    onPress: () => void;
}

export default function ChampionSelector({
    champion,
    version,
    onPress
}: ChampionSelectorProps) {

    const championImageSize = 76;

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && styles.pressed
            ]}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={
                champion === null
                    ? "Select champion"
                    : `Change champion, currently ${champion.ChampionName}`
            }
        >
            {champion !== null ? (
                <ChampionImage
                    champion={champion}
                    version={version}
                    size={championImageSize}
                />
            ) : (
                <View style={[
                    styles.placeholder,
                    {
                        width: championImageSize,
                        height: championImageSize
                    }
                ]}>
                    <Ionicons
                        name="person-add-outline"
                        size={32}
                        color={colors.primary}
                    />
                </View>
            )}

            <View style={styles.details}>
                <Text
                    style={styles.name}
                    numberOfLines={2}
                >
                    {champion?.ChampionName ??
                        "Select Champion"}
                </Text>

                <Text
                    style={styles.description}
                    numberOfLines={2}
                >
                    {champion !== null
                        ? champion.ChampionTitle ??
                            "Champion selected"
                        : "Choose a champion for your build"}
                </Text>

                {champion !== null && (
                    <Text style={styles.action}>
                        Change Champion
                    </Text>
                )}
            </View>

            <Ionicons
                name="chevron-forward"
                size={24}
                color={colors.primary}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        gap: spacing.md,
    },
    pressed: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.primary,
    },
    placeholder: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        alignItems: "center",
        justifyContent: "center",
    },
    details: {
        flex: 1,
        gap: spacing.xs,
    },
    name: {
        color: colors.text,
        fontSize: fontSizes.xl,
        fontWeight: "bold",
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.sm,
    },
    action: {
        color: colors.primary,
        fontSize: fontSizes.sm,
        fontWeight: "500",
        marginTop: spacing.xs,
    },
});