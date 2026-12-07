import { useEffect, useMemo, useState } from "react";

import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";

import { useLocalSearchParams } from "expo-router";

import ArtworkHeader from "../../components/common/ArtworkHeader";
import Card from "../../components/common/Card";
import LevelSelector from "../../components/common/LevelSelector";

import ChampionGrowthList from "../../components/champion/ChampionGrowthList";
import ChampionStatList from "../../components/champion/ChampionStatList";

import { useDatabase } from "../../database/databaseContext";

import {
    getCalculationDataStatus,
    getChampionByID,
    getDataVersion
} from "../../database/databaseQueries";

import { CalculationDataStatus } from "../../types/CalculationDataStatus";
import { ChampionRecord } from "../../types/ChampionRecord";

import { calculateChampionStats } from "../../calculations/championStats";
import { getChampionSplashURL } from "../../services/dataDragon/images";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

export default function ChampionDetails() {
    const db = useDatabase();

    const { id } = useLocalSearchParams<{ id: string }>();

    const [champion, setChampion] =
        useState<ChampionRecord | null>(null);

    const [level, setLevel] = useState(1);

    const [version, setVersion] =
        useState<string | null>(null);

    const [calculationStatus, setCalculationStatus] =
        useState<CalculationDataStatus | null>(null);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    // Retrieve champion details
    useEffect(() => {
        let isActive = true;

        async function loadChampion() {
            setIsLoading(true);
            setError(null);

            try {
                const championID = Number(id);

                if (
                    !Number.isSafeInteger(championID) ||
                    championID <= 0
                ) {
                    throw new Error("Invalid champion ID.");
                }

                const championRecord = await getChampionByID(
                    db,
                    championID
                );

                if (championRecord === null) {
                    throw new Error("Champion not found.");
                }

                const storedVersion = await getDataVersion(
                    db,
                    "DataDragon"
                );

                if (storedVersion === null) {
                    throw new Error(
                        "Data version unavailable."
                    );
                }

                const status =
                    await getCalculationDataStatus(db);

                if (isActive) {
                    setChampion(championRecord);
                    setVersion(storedVersion);
                    setCalculationStatus(status);
                }

                console.log(
                    "Champion details loaded:",
                    championRecord.ChampionName
                );
            }
            catch (error) {
                console.error(
                    "Champion details loading failed:",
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

        loadChampion();

        return () => {
            isActive = false;
        };
    }, [db, id]);

    // Calculate statistics for the selected level
    const calculationResult = useMemo(() => {
        if (
            champion === null ||
            calculationStatus?.isReady !== true
        ) {
            return {
                stats: null,
                error: null
            };
        }

        try {
            return {
                stats: calculateChampionStats(
                    champion,
                    level
                ),
                error: null
            };
        }
        catch (error) {
            return {
                stats: null,
                error: String(error)
            };
        }
    }, [
        champion,
        level,
        calculationStatus
    ]);

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.secondaryText}>
                    Loading champion...
                </Text>
            </View>
        );
    }

    if (
        error !== null ||
        champion === null ||
        version === null
    ) {
        return (
            <View style={styles.centered}>
                <Text style={styles.error}>
                    {error ?? "Champion unavailable."}
                </Text>
            </View>
        );
    }

    const imageURL = getChampionSplashURL(
        champion.ChampionAssetID
    );

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <ArtworkHeader
                    imageURL={imageURL}
                    title={champion.ChampionName}
                    subtitle={
                        champion.ChampionTitle ?? undefined
                    }
                    height={280}
                    blurRadius={0}
                    showIcon={false}
                />

                <View style={styles.content}>
                    <Card>
                        <View style={styles.resourceRow}>
                            <Text style={styles.secondaryText}>
                                Resource Type
                            </Text>

                            <Text style={styles.resource}>
                                {champion.ResourceType ||
                                    "None"}
                            </Text>
                        </View>
                    </Card>

                    <LevelSelector
                        level={level}
                        onLevelChange={setLevel}
                    />

                    <Text style={styles.sectionTitle}>
                        Champion Statistics
                    </Text>

                    {calculationResult.stats !== null ? (
                        <ChampionStatList
                            stats={calculationResult.stats}
                            resourceType={
                                champion.ResourceType
                            }
                        />
                    ) : (
                        <Card>
                            <Text style={styles.warning}>
                                Champion calculations
                                are unavailable.
                            </Text>

                            <Text style={styles.secondaryText}>
                                {calculationResult.error ??
                                    calculationStatus?.errors.join(
                                        "\n"
                                    ) ??
                                    "Calculation data unavailable."}
                            </Text>
                        </Card>
                    )}

                    {calculationStatus?.isReady === true && (
                        <>
                            <Text style={styles.sectionTitle}>
                                Base Statistics and Growth
                            </Text>

                            <ChampionGrowthList
                                champion={champion}
                            />
                        </>
                    )}

                    <Text style={styles.sectionTitle}>
                        Description
                    </Text>

                    <Card>
                        <Text style={styles.description}>
                            {champion.ChampionBlurb ||
                                "No description available."}
                        </Text>
                    </Card>

                    <Text style={styles.note}>
                        Statistics exclude champion-specific
                        passives, abilities, and conditional
                        modifiers.
                    </Text>

                    <Text style={styles.version}>
                        Data Dragon {version}
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContent: {
        paddingBottom: spacing.xxl,
    },
    content: {
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
    },
    sectionTitle: {
        color: colors.primary,
        fontSize: fontSizes.xl,
        fontWeight: "bold",
        marginTop: spacing.sm,
    },
    resourceRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    resource: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "bold",
    },
    description: {
        color: colors.text,
        fontSize: fontSizes.md,
        lineHeight: 22,
    },
    secondaryText: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
    },
    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18,
    },
    version: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        textAlign: "center",
        marginTop: spacing.md,
    },
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.lg,
        gap: spacing.md,
    },
    warning: {
        color: colors.warning,
        fontSize: fontSizes.md,
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
    },
});