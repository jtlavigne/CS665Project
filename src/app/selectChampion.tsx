import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View,
    useWindowDimensions
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ChampionCard from "../components/champion/ChampionCard";
import Screen from "../components/common/Screen";
import SearchBar from "../components/common/SearchBar";

import { useBuildEditor } from "../context/BuildEditorContext";
import { useDatabase } from "../database/databaseContext";

import {
    getAllChampions,
    getDataVersion
} from "../database/databaseQueries";

import { ChampionRecord } from "../types/ChampionRecord";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../theme/theme";

export default function SelectChampion() {
    const db = useDatabase();
    const router = useRouter();

    const {
        build,
        setChampion
    } = useBuildEditor();

    const { width } = useWindowDimensions();

    const [champions, setChampions] =
        useState<ChampionRecord[]>([]);

    const [version, setVersion] =
        useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState("");

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const columnCount = 3;

    const cardWidth = (
        width -
        spacing.lg * 2 -
        spacing.sm * (columnCount - 1)
    ) / columnCount;

    const championImageSize = Math.floor(
        cardWidth - spacing.sm * 2 - 2
    );

    // Retrieve champion data
    useEffect(() => {
        let isActive = true;

        async function loadChampions() {
            try {
                const storedVersion = await getDataVersion(
                    db,
                    "DataDragon"
                );

                if (storedVersion === null) {
                    throw new Error(
                        "Data Dragon version not found."
                    );
                }

                const championRecords =
                    await getAllChampions(db);

                if (isActive) {
                    setVersion(storedVersion);
                    setChampions(championRecords);
                }

                console.log(
                    "Selection champions loaded:",
                    championRecords.length
                );
            }
            catch (error) {
                console.error(
                    "Champion loading failed:",
                    error
                );

                if (isActive) {
                    setError(String(error));
                }
            }
            finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        }

        loadChampions();

        return () => {
            isActive = false;
        };
    }, [db]);

    // Filter champions
    const filteredChampions = useMemo(() => {
        const normalizedSearch =
            searchTerm.trim().toLowerCase();

        return champions.filter(champion =>
            champion.ChampionName
                .toLowerCase()
                .includes(normalizedSearch)
        );
    }, [champions, searchTerm]);

    // Update the build and return to the editor
    function selectChampion(champion: ChampionRecord): void {
        setChampion(champion);

        console.log(
            "Build champion selected:",
            champion.ChampionID,
            champion.ChampionName
        );

        if (router.canGoBack()) {
            router.back();
        }
        else {
            router.replace("/");
        }
    }

    if (isLoading) {
        return (
            <Screen>
                <View style={styles.centered}>
                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />

                    <Text style={styles.description}>
                        Loading champions...
                    </Text>
                </View>
            </Screen>
        );
    }

    if (error !== null || version === null) {
        return (
            <Screen>
                <Text style={styles.error}>
                    {error ?? "Data version unavailable."}
                </Text>
            </Screen>
        );
    }

    return (
        <Screen>
            {build.champion !== null && (
                <View style={styles.currentChampion}>
                    <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.primary}
                    />

                    <View style={styles.currentDetails}>
                        <Text style={styles.description}>
                            Currently Selected
                        </Text>

                        <Text style={styles.currentName}>
                            {build.champion.ChampionName}
                        </Text>
                    </View>
                </View>
            )}

            <SearchBar
                value={searchTerm}
                onChangeText={setSearchTerm}
                placeholder="Search champions..."
            />

            <Text style={styles.description}>
                {filteredChampions.length} of{" "}
                {champions.length} champions
            </Text>

            <FlatList
                data={filteredChampions}
                numColumns={columnCount}
                keyExtractor={champion =>
                    String(champion.ChampionID)
                }
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.list}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                initialNumToRender={18}
                maxToRenderPerBatch={18}
                windowSize={5}
                renderItem={({ item }) => {
                    const isSelected =
                        build.champion?.ChampionID ===
                        item.ChampionID;

                    return (
                        <View style={{ width: cardWidth }}>
                            <ChampionCard
                                champion={item}
                                version={version}
                                imageSize={championImageSize}
                                onPress={selectChampion}
                            />

                            {isSelected && (
                                <View
                                    style={styles.selectedOverlay}
                                    pointerEvents="none"
                                >
                                    <View style={styles.selectedBadge}>
                                        <Ionicons
                                            name="checkmark"
                                            size={16}
                                            color={colors.background}
                                        />
                                    </View>
                                </View>
                            )}
                        </View>
                    );
                }}
                ListEmptyComponent={
                    <View style={styles.centered}>
                        <Text style={styles.emptyTitle}>
                            No champions found
                        </Text>

                        <Text style={styles.description}>
                            Try changing your search.
                        </Text>
                    </View>
                }
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    row: {
        gap: spacing.sm,
    },
    list: {
        gap: spacing.sm,
        paddingBottom: spacing.lg,
    },
    currentChampion: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        borderColor: colors.primary,
        borderWidth: 1,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        gap: spacing.md,
    },
    currentDetails: {
        flex: 1,
        gap: spacing.xs,
    },
    currentName: {
        color: colors.primary,
        fontSize: fontSizes.lg,
        fontWeight: "bold",
    },
    selectedOverlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        borderWidth: 2,
        borderColor: colors.primary,
        borderRadius: borderRadius.md,
    },
    selectedBadge: {
        position: "absolute",
        top: spacing.xs,
        right: spacing.xs,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    centered: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.md,
        padding: spacing.lg,
    },
    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
    },
    emptyTitle: {
        color: colors.text,
        fontSize: fontSizes.xl,
        fontWeight: "bold",
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
    },
});