import { LinearGradient } from "expo-linear-gradient";
import { Image, StyleSheet, Text, View } from "react-native";

import GameImage from "./GameImage";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface ArtworkHeaderProps {
    imageURL: string | null;
    title: string;
    subtitle?: string;
    height?: number;
    blurRadius?: number;
    showIcon?: boolean;
    iconSize?: number;
}

export default function ArtworkHeader({
    imageURL,
    title,
    subtitle,
    height = 280,
    blurRadius = 0,
    showIcon = false,
    iconSize = 96
}: ArtworkHeaderProps) {

    return (
        <View style={[styles.container, { height }]}>
            {imageURL !== null && (
                <Image
                    source={{ uri: imageURL }}
                    style={styles.image}
                    resizeMode="cover"
                    blurRadius={blurRadius}
                />
            )}

            <LinearGradient
                colors={[
                    "rgba(13, 19, 28, 0.15)",
                    "rgba(13, 19, 28, 0.35)",
                    "rgba(13, 19, 28, 0.85)",
                    colors.background
                ]}
                locations={[0, 0.35, 0.75, 1]}
                style={styles.gradient}
            />

            {showIcon && (
                <View style={styles.iconContainer}>
                    <View style={styles.iconBorder}>
                        <GameImage
                            imageURL={imageURL}
                            size={iconSize}
                        />
                    </View>
                </View>
            )}

            <View style={styles.details}>
                <Text style={styles.title}>
                    {title}
                </Text>

                {subtitle !== undefined && (
                    <Text style={styles.subtitle}>
                        {subtitle}
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        backgroundColor: colors.background,
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: "100%",
    },
    gradient: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    },
    iconContainer: {
        position: "absolute",
        top: spacing.xxl,
        left: 0,
        right: 0,
        alignItems: "center",
    },
    iconBorder: {
        borderWidth: 2,
        borderColor: colors.primary,
        borderRadius: borderRadius.lg,
        padding: spacing.xs,
        backgroundColor: colors.background,
    },
    details: {
        position: "absolute",
        bottom: spacing.lg,
        left: spacing.lg,
        right: spacing.lg,
        gap: spacing.xs,
    },
    title: {
        color: colors.text,
        fontSize: fontSizes.title,
        fontWeight: "bold",
    },
    subtitle: {
        color: colors.gold,
        fontSize: fontSizes.lg,
        fontWeight: "500",
    },
});