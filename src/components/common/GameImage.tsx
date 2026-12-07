import { useState } from "react";

import {
    ActivityIndicator,
    Image,
    StyleSheet,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    borderRadius,
    colors
} from "../../theme/theme";

interface GameImageProps {
    imageURL: string | null;
    size: number;
}

export default function GameImage({
    imageURL,
    size
}: GameImageProps) {
    return (
        <ImageContent
            key={imageURL ?? "missing"}
            imageURL={imageURL}
            size={size}
        />
    );
}

function ImageContent({
    imageURL,
    size
}: GameImageProps) {

    const [isLoading, setIsLoading] = useState(
        imageURL !== null
    );

    const [hasError, setHasError] = useState(false);

    return (
        <View style={[
            styles.container,
            {
                width: size,
                height: size
            }
        ]}>
            {imageURL !== null && !hasError ? (
                <Image
                    source={{ uri: imageURL }}
                    style={styles.image}
                    resizeMode="cover"
                    onLoad={() => {
                        setIsLoading(false);
                    }}
                    onLoadEnd={() => {
                        setIsLoading(false);
                    }}
                    onError={event => {
                        setHasError(true);
                        setIsLoading(false);

                        console.warn(
                            "Image loading failed:",
                            imageURL,
                            event.nativeEvent.error
                        );
                    }}
                />
            ) : (
                <Ionicons
                    name="image-outline"
                    size={size / 2}
                    color={colors.textMuted}
                />
            )}

            {isLoading && !hasError && imageURL !== null && (
                <View
                    style={styles.loading}
                    pointerEvents="none"
                >
                    <ActivityIndicator
                        size="small"
                        color={colors.primary}
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: "100%",
    },
    loading: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceElevated,
    },
});