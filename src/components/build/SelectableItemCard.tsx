import {
    StyleSheet,
    Text,
    View
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ItemCard from "../item/ItemCard";

import { ItemRecord } from "../../types/ItemRecord";
import { ItemStatRecord } from "../../types/ItemStatRecord";
import { ItemViewMode } from "../../types/ItemViewMode";

import {
    borderRadius,
    colors,
    fontSizes,
    spacing
} from "../../theme/theme";

interface SelectableItemCardProps {
    item: ItemRecord;
    stats: ItemStatRecord[];
    version: string;
    viewMode: ItemViewMode;
    imageSize: number;
    isEquipped: boolean;
    disabled: boolean;
    onSelect: (item: ItemRecord) => void;
}

export default function SelectableItemCard({
    item,
    stats,
    version,
    viewMode,
    imageSize,
    isEquipped,
    disabled,
    onSelect
}: SelectableItemCardProps) {

    function selectItem(item: ItemRecord): void {
        if (!disabled) {
            onSelect(item);
        }
    }

    return (
        <View style={[
            styles.container,
            isEquipped && styles.equipped,
            disabled && styles.disabled
        ]}>
            <ItemCard
                item={item}
                stats={stats}
                version={version}
                viewMode={viewMode}
                imageSize={imageSize}
                onPress={selectItem}
            />

            {isEquipped && (
                <View style={styles.indicator}>
                    <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={colors.primary}
                    />

                    <Text
                        style={styles.indicatorText}
                        numberOfLines={1}
                    >
                        Equipped
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderWidth: 1,
        borderColor: "transparent",
        borderRadius: borderRadius.lg,
    },
    equipped: {
        borderColor: colors.primary,
        backgroundColor: colors.surface,
    },
    disabled: {
        opacity: 0.5,
    },
    indicator: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xs,
        padding: spacing.xs,
    },
    indicatorText: {
        color: colors.primary,
        fontSize: fontSizes.xs,
        fontWeight: "500",
    },
});