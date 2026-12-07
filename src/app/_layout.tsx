
import { useEffect, useState } from "react";

import { Stack } from "expo-router";

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View
} from "react-native";

import { SQLiteDatabase } from "expo-sqlite";

import {
  initializeDatabase
} from "../database/database";

import {
  DatabaseContext
} from "../database/databaseContext";

import { syncData } from "../services/dataDragon/syncData";

import {
  BuildEditorProvider
} from "../context/BuildEditorContext";

import {
  colors,
  fontSizes,
  spacing
} from "../theme/theme";

export default function Index() {

    const [db, setDb] =
        useState<SQLiteDatabase | null>(null);

    const [initializationError, setInitializationError] =
        useState<string | null>(null);

    // Initialize and synchronize the database
    useEffect(() => {

        initializeDatabase()
            .then(async database => {

                await syncData(database);

                setDb(database);
            })
            .catch(error => {

                console.error(
                    "Failed to initialize application:",
                    error
                );

                setInitializationError(
                    String(error)
                );
            });

    }, []);

    // Display initialization errors
    if (initializationError) {

        return (
            <View style={styles.centered}>

                <Text style={styles.errorTitle}>
                    Initialization Failed
                </Text>

                <Text style={styles.error}>
                    {initializationError}
                </Text>

            </View>
        );
    }

    // Wait for the database to initialize
    if (!db) {

        return (
            <View style={styles.centered}>

                <ActivityIndicator
                    size="large"
                    color={colors.primary}
                />

                <Text style={styles.loadingText}>
                    Initializing League Build Planner...
                </Text>

            </View>
        );
    }

    return (
        <DatabaseContext.Provider value={db}>

            <BuildEditorProvider>

                <Stack
                    screenOptions={{
                        headerTransparent: false,
                        headerStyle: {
                            backgroundColor:
                                colors.background
                        },
                        headerTintColor:
                            colors.primary,
                        headerShadowVisible: false,
                        contentStyle: {
                            backgroundColor:
                                colors.background
                        }
                    }}
                >

                    {/* Main tab navigation */}
                    <Stack.Screen
                        name="(tabs)"
                        options={{
                            headerShown: false
                        }}
                    />

                    {/* Item details */}
                    <Stack.Screen
                        name="item/[id]"
                        options={{
                            title: "Item Details",
                            headerShown: true,
                            headerBackButtonDisplayMode:
                                "minimal"
                        }}
                    />

                    {/* Champion details */}
                    <Stack.Screen
                        name="champion/[id]"
                        options={{
                            title: "Champion Details",
                            headerShown: true,
                            headerBackButtonDisplayMode:
                                "minimal"
                        }}
                    />

                    {/* Champion selection */}
                    <Stack.Screen
                        name="selectChampion"
                        options={{
                            title: "Select Champion",
                            headerShown: true,
                            headerBackButtonDisplayMode:
                                "minimal"
                        }}
                    />

                    {/* Item selection */}
                    <Stack.Screen
                        name="selectItem"
                        options={{
                            title: "Select Item",
                            headerShown: true,
                            headerBackButtonDisplayMode:
                                "minimal"
                        }}
                    />

                    {/* Save build */}
                    <Stack.Screen
                        name="saveBuild"
                        options={{
                            title: "Save Build",
                            headerShown: true,
                            headerBackButtonDisplayMode:
                                "minimal"
                        }}
                    />

                </Stack>

            </BuildEditorProvider>

        </DatabaseContext.Provider>
    );
}

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: spacing.lg,
        gap: spacing.md
    },
    loadingText: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        textAlign: "center"
    },
    errorTitle: {
        color: colors.error,
        fontSize: fontSizes.xl,
        fontWeight: "700",
        textAlign: "center"
    },
    error: {
        color: colors.error,
        fontSize: fontSizes.md,
        textAlign: "center",
        lineHeight: 20
    }
});
