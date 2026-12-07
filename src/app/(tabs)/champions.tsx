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

import ChampionCard from "../../components/champion/ChampionCard";
import Screen from "../../components/common/Screen";
import SearchBar from "../../components/common/SearchBar";

import { useDatabase } from "../../database/databaseContext";

import {
    getAllChampions,
    getDataVersion
} from "../../database/databaseQueries";

import { ChampionRecord } from "../../types/ChampionRecord";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

export default function Champions() {
    const db = useDatabase();
    const router = useRouter();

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

                setVersion(storedVersion);
                setChampions(championRecords);

                console.log(
                    "Champions loaded:",
                    championRecords.length
                );
            }
            catch (error) {
                console.error(
                    "Champion loading failed:",
                    error
                );

                setError(String(error));
            }
            finally {
                setIsLoading(false);
            }
        }

        loadChampions();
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

    // Handle champion selection
    function selectChampion(champion: ChampionRecord): void {
        console.log(
            "Champion selected:",
            champion.ChampionID,
            champion.ChampionName
        );

        router.push({
            pathname: "/champion/[id]",
            params: {
                id: String(champion.ChampionID)
            }
        });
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
                renderItem={({ item }) => (
                    <View style={{ width: cardWidth }}>
                        <ChampionCard
                            champion={item}
                            version={version}
                            imageSize={championImageSize}
                            onPress={selectChampion}
                        />
                    </View>
                )}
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