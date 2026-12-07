
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";

import {
    ActivityIndicator,
    Animated,
    Easing,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import SettingsRow from "./SettingsRow";
import SettingsSection from "./SettingsSection";

import { useDatabase } from "../../database/databaseContext";

import {
    getSettingsInformation,
    SettingsInformation
} from "../../services/settings/settingsService";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface SettingsDrawerProps {
    visible: boolean;
    onClose: () => void;
}

export default function SettingsDrawer({
    visible,
    onClose
}: SettingsDrawerProps) {

    const db = useDatabase();

    const { width } = useWindowDimensions();

    const insets = useSafeAreaInsets();

    const drawerWidth =
        Math.min(width * 0.85, 400);

    const animation =
        useRef(new Animated.Value(0)).current;

    const requestIDRef =
        useRef(0);

    const [isMounted, setIsMounted] =
        useState(visible);

    const [information, setInformation] =
        useState<SettingsInformation | null>(null);

    const [isLoading, setIsLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    // Retrieve the current database information
    const loadInformation = useCallback(async () => {

        const requestID = ++requestIDRef.current;

        setIsLoading(true);

        setError(null);

        try {

            const settingsInformation =
                await getSettingsInformation(db);

            if (requestID === requestIDRef.current) {

                setInformation(settingsInformation);
            }
        }
        catch (error) {

            console.error(
                "Failed to load settings information:",
                error
            );

            if (requestID === requestIDRef.current) {

                setError(
                    error instanceof Error
                        ? error.message
                        : String(error)
                );
            }
        }
        finally {

            if (requestID === requestIDRef.current) {

                setIsLoading(false);
            }
        }

    }, [db]);

    // Refresh information when opening the drawer
    useEffect(() => {

        if (visible) {

            void loadInformation();
        }

        return () => {

            requestIDRef.current++;
        };

    }, [visible, loadInformation]);

    // Mount the drawer before starting the animation
    useEffect(() => {

        if (visible) {

            setIsMounted(true);
        }

    }, [visible]);

    // Animate opening and closing
    useEffect(() => {

        if (!isMounted) {
            return;
        }

        const drawerAnimation = Animated.timing(
            animation,
            {
                toValue: visible ? 1 : 0,

                duration: visible ? 250 : 200,

                easing: visible
                    ? Easing.out(Easing.cubic)
                    : Easing.in(Easing.cubic),

                useNativeDriver:
                    Platform.OS !== "web"
            }
        );

        drawerAnimation.start(({ finished }) => {

            if (finished && !visible) {

                setIsMounted(false);
            }
        });

        return () => {

            drawerAnimation.stop();
        };

    }, [
        visible,
        isMounted,
        animation
    ]);

    // Calculate the drawer position
    const translateX = animation.interpolate({

        inputRange: [0, 1],

        outputRange: [drawerWidth, 0]
    });

    // Calculate the background opacity
    const overlayOpacity = animation.interpolate({

        inputRange: [0, 1],

        outputRange: [0, 0.65]
    });

    if (!isMounted) {
        return null;
    }

    return (
        <Modal
            visible={isMounted}
            transparent={true}
            animationType="none"
            statusBarTranslucent={true}
            navigationBarTranslucent={true}
            onRequestClose={onClose}
        >

            <View style={styles.container}>

                {/* Background overlay */}
                <Animated.View
                    style={[
                        styles.overlay,
                        { opacity: overlayOpacity }
                    ]}
                >

                    <Pressable
                        style={styles.overlayPressable}
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Close settings"
                    />

                </Animated.View>

                {/* Settings drawer */}
                <Animated.View
                    accessibilityViewIsModal={true}
                    style={[
                        styles.drawer,
                        {
                            width: drawerWidth,

                            paddingTop: insets.top,

                            paddingBottom: insets.bottom,

                            transform: [
                                { translateX: translateX }
                            ]
                        }
                    ]}
                >

                    {/* Drawer header */}
                    <View style={styles.header}>

                        <View style={styles.headerTitle}>

                            <Ionicons
                                name="settings-outline"
                                size={26}
                                color={colors.primary}
                            />

                            <Text style={styles.title}>
                                Settings
                            </Text>

                        </View>

                        <Pressable
                            onPress={onClose}
                            accessibilityRole="button"
                            accessibilityLabel="Close settings"
                            hitSlop={10}
                            style={styles.closeButton}
                        >

                            <Ionicons
                                name="close-outline"
                                size={28}
                                color={colors.textSecondary}
                            />

                        </Pressable>

                    </View>

                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.content}
                        showsVerticalScrollIndicator={false}
                    >

                        {/* Loading state */}
                        {isLoading && !information && (

                            <View style={styles.loading}>

                                <ActivityIndicator
                                    size="large"
                                    color={colors.primary}
                                />

                                <Text style={styles.description}>
                                    Loading settings...
                                </Text>

                            </View>

                        )}

                        {/* Error state */}
                        {error && (

                            <SettingsSection
                                title="Unable to Load Settings"
                                icon="alert-circle-outline"
                            >

                                <Text style={styles.error}>
                                    {error}
                                </Text>

                            </SettingsSection>

                        )}

                        {information && (

                            <>

                                {/* Game data information */}
                                <SettingsSection
                                    title="Game Data"
                                    icon="cloud-download-outline"
                                >

                                    <SettingsRow
                                        label="Data Dragon"
                                        value={
                                            information.dataDragonVersion ??
                                            "Unavailable"
                                        }
                                    />

                                    <SettingsRow
                                        label="Community Dragon"
                                        value={
                                            information.communityDragonVersion ??
                                            "Unavailable"
                                        }
                                    />

                                    <SettingsRow
                                        label="Calculation Data"
                                        value={
                                            information.calculationsReady
                                                ? "Ready"
                                                : "Incomplete"
                                        }
                                        valueColor={
                                            information.calculationsReady
                                                ? colors.success
                                                : colors.warning
                                        }
                                    />

                                    <SettingsRow
                                        label="Champions"
                                        value={
                                            information.championCount
                                        }
                                    />

                                    <SettingsRow
                                        label="Available Items"
                                        value={
                                            information.availableItemCount
                                        }
                                    />

                                    <Text style={styles.note}>
                                        Game data is checked
                                        automatically when the
                                        application starts.
                                    </Text>

                                </SettingsSection>

                                {/* Local database information */}
                                <SettingsSection
                                    title="Local Storage"
                                    icon="server-outline"
                                >

                                    <SettingsRow
                                        label="Database"
                                        value="leagueplanner.db"
                                    />

                                    <SettingsRow
                                        label="Saved Builds"
                                        value={
                                            information.buildCount
                                        }
                                    />

                                    <SettingsRow
                                        label="Stored Items"
                                        value={
                                            information.itemCount
                                        }
                                    />

                                    <SettingsRow
                                        label="Stat Types"
                                        value={
                                            information.statCount
                                        }
                                    />

                                    <SettingsRow
                                        label="Item Stat Records"
                                        value={
                                            information.itemStatCount
                                        }
                                    />

                                    <SettingsRow
                                        label="Offline Game Data"
                                        value={
                                            information.dataDragonVersion
                                                ? "Available"
                                                : "Unavailable"
                                        }
                                        valueColor={
                                            information.dataDragonVersion
                                                ? colors.success
                                                : colors.warning
                                        }
                                    />

                                    <Text style={styles.note}>
                                        Saved builds and game data
                                        are stored locally on
                                        this device.
                                    </Text>

                                </SettingsSection>

                                {/* Data parser information */}
                                {__DEV__ && (

                                    <SettingsSection
                                        title="Data Versions"
                                        icon="code-slash-outline"
                                    >

                                        <SettingsRow
                                            label="Item Stat Parser"
                                            value={
                                                information.itemStatParserVersion ??
                                                "Unavailable"
                                            }
                                        />

                                        <SettingsRow
                                            label="Champion Parser"
                                            value={
                                                information.championSupplementParserVersion ??
                                                "Unavailable"
                                            }
                                        />

                                        <SettingsRow
                                            label="Item Availability"
                                            value={
                                                information.itemAvailabilityVersion ??
                                                "Unavailable"
                                            }
                                        />

                                    </SettingsSection>

                                )}

                            </>

                        )}

                        {/* Refresh database information */}
                        <Pressable
                            disabled={isLoading}
                            onPress={() =>
                                void loadInformation()
                            }
                            accessibilityRole="button"
                            style={[
                                styles.refreshButton,
                                isLoading && styles.disabled
                            ]}
                        >

                            {isLoading ? (

                                <ActivityIndicator
                                    size="small"
                                    color={colors.primary}
                                />

                            ) : (

                                <Ionicons
                                    name="refresh-outline"
                                    size={22}
                                    color={colors.primary}
                                />

                            )}

                            <Text style={styles.refreshText}>
                                {isLoading
                                    ? "Refreshing..."
                                    : "Refresh Information"}
                            </Text>

                        </Pressable>

                        {/* Calculation information */}
                        <SettingsSection
                            title="Calculations"
                            icon="calculator-outline"
                        >

                            <Text style={styles.description}>
                                Build statistics are calculated
                                using champion base statistics,
                                champion level scaling, and
                                supported item stat bonuses.
                            </Text>

                            <View style={styles.divider} />

                            <Text style={styles.subheading}>
                                Included
                            </Text>

                            <Text style={styles.description}>
                                • Champion level scaling
                            </Text>

                            <Text style={styles.description}>
                                • Item stat bonuses
                            </Text>

                            <Text style={styles.description}>
                                • Attack and movement speed
                            </Text>

                            <Text style={styles.description}>
                                • Armor and magic resistance
                            </Text>

                            <Text style={styles.description}>
                                • Effective health
                            </Text>

                            <Text style={styles.description}>
                                • Total equipment cost
                            </Text>

                            <View style={styles.divider} />

                            <Text style={styles.subheading}>
                                Not Included
                            </Text>

                            <Text style={styles.description}>
                                • Conditional item passives
                            </Text>

                            <Text style={styles.description}>
                                • Champion-specific interactions
                            </Text>

                            <Text style={styles.description}>
                                • Runes and stat shards
                            </Text>

                            <Text style={styles.note}>
                                Calculated statistics may differ
                                from actual in-game statistics.
                            </Text>

                        </SettingsSection>

                        {/* Application information */}
                        <SettingsSection
                            title="About"
                            icon="information-circle-outline"
                        >

                            <Text style={styles.applicationName}>
                                LeagueBuildPlanner
                            </Text>

                            <Text style={styles.description}>
                                A League of Legends build
                                planning and stat calculation
                                utility.
                            </Text>

                            <SettingsRow
                                label="Game Data Sources"
                                value="DD / CDragon"
                            />

                            <SettingsRow
                                label="Platform"
                                value={
                                    Platform.OS === "ios"
                                        ? "iOS"
                                        : Platform.OS === "android"
                                            ? "Android"
                                            : Platform.OS === "web"
                                                ? "Web"
                                                : Platform.OS
                                }
                            />

                            <View style={styles.divider} />

                            <Text style={styles.note}>
                                LeagueBuildPlanner is an
                                independent application and
                                is not endorsed by Riot Games.
                            </Text>

                        </SettingsSection>

                    </ScrollView>

                </Animated.View>

            </View>

        </Modal>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "#000000"
    },

    overlayPressable: {
        flex: 1
    },

    drawer: {
        position: "absolute",
        top: 0,
        bottom: 0,
        right: 0,
        backgroundColor: colors.surface,
        borderLeftWidth: 1,
        borderLeftColor: colors.border
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border
    },

    headerTitle: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm
    },

    title: {
        color: colors.primary,
        fontSize: fontSizes.xxl,
        fontWeight: "700"
    },

    closeButton: {
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.xs
    },

    scrollView: {
        flex: 1
    },

    content: {
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.md
    },

    loading: {
        alignItems: "center",
        justifyContent: "center",
        padding: spacing.xl,
        gap: spacing.md
    },

    description: {
        color: colors.textSecondary,
        fontSize: fontSizes.md,
        lineHeight: 21
    },

    note: {
        color: colors.textMuted,
        fontSize: fontSizes.sm,
        lineHeight: 18
    },

    error: {
        color: colors.error,
        fontSize: fontSizes.md,
        lineHeight: 20
    },

    refreshButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        minHeight: 48,
        gap: spacing.sm
    },

    refreshText: {
        color: colors.primary,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },

    subheading: {
        color: colors.text,
        fontSize: fontSizes.md,
        fontWeight: "600"
    },

    applicationName: {
        color: colors.primary,
        fontSize: fontSizes.lg,
        fontWeight: "700"
    },

    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: spacing.xs
    },

    disabled: {
        opacity: 0.5
    }
});
