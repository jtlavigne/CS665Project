
import { useState } from "react";

import { Ionicons } from "@expo/vector-icons";

import { Tabs } from "expo-router";

import {
    Pressable,
    StyleSheet,
    View
} from "react-native";

import SettingsDrawer from "../../components/settings/SettingsDrawer";

import {
    colors,
    spacing
} from "../../theme/theme";

export default function TabLayout() {

    const [settingsVisible, setSettingsVisible] =
        useState(false);

    // Open the settings drawer
    function openSettings() {

        setSettingsVisible(true);
    }

    // Close the settings drawer
    function closeSettings() {

        setSettingsVisible(false);
    }

    return (
        <View style={styles.container}>

            <Tabs
                screenOptions={{

                    tabBarActiveTintColor:
                        colors.primary,

                    tabBarInactiveTintColor:
                        colors.textSecondary,

                    tabBarStyle: {
                        backgroundColor:
                            colors.surface,

                        borderTopColor:
                            colors.border
                    },

                    headerStyle: {
                        backgroundColor:
                            colors.background
                    },

                    headerTintColor:
                        colors.text,

                    headerTitleStyle: {
                        fontWeight: "bold"
                    },

                    headerShadowVisible: false,

                    headerRight: () => (

                        <Pressable
                            onPress={openSettings}
                            accessibilityRole="button"
                            accessibilityLabel="Open settings"
                            hitSlop={10}
                            style={styles.menuButton}
                        >

                            <Ionicons
                                name="menu-outline"
                                color={colors.primary}
                                size={30}
                            />

                        </Pressable>

                    )
                }}
            >

                {/* Build editor */}
                <Tabs.Screen
                    name="index"
                    options={{
                        title: "Build",

                        headerTitle: "Build Editor",

                        tabBarIcon: ({ focused, size }) => (

                            <Ionicons
                                name="hammer-outline"
                                color={
                                    focused
                                        ? colors.primary
                                        : colors.textSecondary
                                }
                                size={size}
                            />

                        )
                    }}
                />

                {/* Champion browser */}
                <Tabs.Screen
                    name="champions"
                    options={{
                        title: "Champions",

                        tabBarIcon: ({ focused, size }) => (

                            <Ionicons
                                name="people-outline"
                                color={
                                    focused
                                        ? colors.primary
                                        : colors.textSecondary
                                }
                                size={size}
                            />

                        )
                    }}
                />

                {/* Item browser */}
                <Tabs.Screen
                    name="items"
                    options={{
                        title: "Items",

                        tabBarIcon: ({ focused, size }) => (

                            <Ionicons
                                name="cube-outline"
                                color={
                                    focused
                                        ? colors.primary
                                        : colors.textSecondary
                                }
                                size={size}
                            />

                        )
                    }}
                />

                {/* Saved builds */}
                <Tabs.Screen
                    name="saved"
                    options={{
                        title: "Saved",

                        headerTitle: "Saved Builds",

                        tabBarIcon: ({ focused, size }) => (

                            <Ionicons
                                name="bookmark-outline"
                                color={
                                    focused
                                        ? colors.primary
                                        : colors.textSecondary
                                }
                                size={size}
                            />

                        )
                    }}
                />

            </Tabs>

            {/* Shared settings drawer */}
            <SettingsDrawer
                visible={settingsVisible}
                onClose={closeSettings}
            />

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.background
    },

    menuButton: {
        justifyContent: "center",
        alignItems: "center",
        marginRight: spacing.lg,
        padding: spacing.xs
    }
});
