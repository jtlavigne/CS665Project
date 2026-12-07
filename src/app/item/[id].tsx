import { useEffect, useState } from "react";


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
import ItemStatList from "../../components/item/ItemStatList";

import { useDatabase } from "../../database/databaseContext";

import {
    getDataVersion,
    getItemByID,
    getItemStatsByID
} from "../../database/databaseQueries";

import { ItemRecord } from "../../types/ItemRecord";
import { ItemStatRecord } from "../../types/ItemStatRecord";

import { getItemImageURL } from "../../services/dataDragon/images";
import { formatItemDescription } from "../../utils/formatItemDescription";

import {
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

export default function ItemDetails() {
    const db = useDatabase();

    const { id } = useLocalSearchParams<{ id: string }>();

    const [item, setItem] =
        useState<ItemRecord | null>(null);

    const [stats, setStats] =
        useState<ItemStatRecord[]>([]);

    const [version, setVersion] =
        useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    // Retrieve item details
    useEffect(() => {
        let isActive = true;

        async function loadItem() {
            setIsLoading(true);
            setError(null);

            try {
                const itemID = Number(id);

                if (!Number.isSafeInteger(itemID) || itemID <= 0) {
                    throw new Error("Invalid item ID.");
                }

                const itemRecord = await getItemByID(
                    db,
                    itemID
                );

                if (itemRecord === null) {
                    throw new Error("Item not found.");
                }

                const itemStats = await getItemStatsByID(
                    db,
                    itemID
                );

                const storedVersion = await getDataVersion(
                    db,
                    "DataDragon"
                );

                if (storedVersion === null) {
                    throw new Error("Data version unavailable.");
                }

                if (isActive) {
                    setItem(itemRecord);
                    setStats(itemStats);
                    setVersion(storedVersion);
                }

                console.log(
                    "Item details loaded:",
                    itemRecord.ItemName
                );
            }
            catch (error) {
                console.error(
                    "Item details loading failed:",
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

        loadItem();

        return () => {
            isActive = false;
        };
    }, [db, id]);

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.secondaryText}>
                    Loading item...
                </Text>
            </View>
        );
    }

    if (error !== null || item === null || version === null) {
        return (
            <View style={styles.centered}>
                <Text style={styles.error}>
                    {error ?? "Item unavailable."}
                </Text>
            </View>
        );
    }

    const imageURL = item.ItemImage
        ? getItemImageURL(version, item.ItemImage)
        : null;

    const description = formatItemDescription(
        item.Description
    );

    const cost = item.TotalCost !== null
        ? `${item.TotalCost.toLocaleString()} Gold`
        : "Cost unavailable";

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <ArtworkHeader
                    imageURL={imageURL}
                    title={item.ItemName}
                    subtitle={cost}
                    height={240}
                    blurRadius={15}
                    showIcon={true}
                    iconSize={96}
                />

                <View style={styles.content}>
                    {item.IsActive !== 1 && (
                        <Card>
                            <Text style={styles.warning}>
                                This item is no longer active
                                in the current patch.
                            </Text>
                        </Card>
                    )}

                    <Text style={styles.sectionTitle}>
                        Statistics
                    </Text>

                    <ItemStatList stats={stats}/>

                    <Text style={styles.sectionTitle}>
                        Description
                    </Text>

                    <Card>
                        <Text style={styles.description}>
                            {description ||
                                item.PlainText ||
                                "No additional description."}
                        </Text>
                    </Card>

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
    description: {
        color: colors.text,
        fontSize: fontSizes.md,
        lineHeight: 22,
    },
    secondaryText: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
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