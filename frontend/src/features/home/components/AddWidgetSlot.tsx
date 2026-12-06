import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Path, Svg } from "react-native-svg";

import WidgetTypeIcon from "@/features/home/components/widgets/WidgetTypeIcon";
import {
  ADD_WIDGET_OPTIONS,
  type AddWidgetType,
} from "@/features/home/helpers/addWidget";
import type { Rect } from "@/features/home/helpers/gridLayout";
import { Menu, MenuItem, MenuItemLabel } from "@/shared/components/ui/menu";
import useTheme from "@/shared/hooks/useTheme";

const SPRING = { damping: 20, stiffness: 220, mass: 0.8 };
const SLOT_CLASSNAME =
  "flex-1 items-center justify-center rounded-3xl border-2 border-dashed border-primary/25 bg-primary/5 active:scale-[0.98] active:bg-primary/10 web:cursor-pointer web:hover:border-primary/40 web:hover:bg-primary/10";

export type AddWidgetSlotProps = {
  rect: Rect;
  compact: boolean;
  onPressAdd: () => void;
  onSelect: (type: AddWidgetType) => void;
};

export default function AddWidgetSlot({
  rect,
  compact,
  onPressAdd,
  onSelect,
}: AddWidgetSlotProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const x = useSharedValue(rect.x);
  const y = useSharedValue(rect.y);
  const width = useSharedValue(rect.width);
  const height = useSharedValue(rect.height);

  useEffect(() => {
    x.value = withSpring(rect.x, SPRING);
    y.value = withSpring(rect.y, SPRING);
    width.value = withSpring(rect.width, SPRING);
    height.value = withSpring(rect.height, SPRING);
  }, [height, rect.height, rect.width, rect.x, rect.y, width, x, y]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  const slotFace = (
    <View className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">
      <Svg fill="none" height={32} viewBox="0 0 24 24" width={32}>
        <Path
          d="M12 5v14M5 12h14"
          stroke={colors.primary}
          strokeLinecap="round"
          strokeWidth={1.5}
        />
      </Svg>
    </View>
  );

  return (
    <Animated.View
      entering={FadeIn.duration(160)}
      style={[styles.slot, animatedStyle]}
    >
      {compact ? (
        <Pressable
          accessibilityLabel={t("home.addWidget")}
          accessibilityRole="button"
          className={SLOT_CLASSNAME}
          onPress={onPressAdd}
        >
          {slotFace}
        </Pressable>
      ) : (
        <Menu
          offset={8}
          placement="bottom left"
          trigger={(triggerProps, state) => (
            <Pressable
              {...triggerProps}
              accessibilityLabel={t("home.addWidget")}
              accessibilityRole="button"
              accessibilityState={{ expanded: state.open }}
              className={`${SLOT_CLASSNAME} ${
                state.open ? "bg-primary/10" : ""
              }`}
            >
              {slotFace}
            </Pressable>
          )}
        >
          {ADD_WIDGET_OPTIONS.map((option) => (
            <MenuItem
              key={option.type}
              textValue={t(option.labelKey)}
              onPress={() => onSelect(option.type)}
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-surface">
                <WidgetTypeIcon type={option.type} />
              </View>

              <View className="flex-1">
                <MenuItemLabel className="text-sm font-semibold">
                  {t(option.labelKey)}
                </MenuItemLabel>
                <Text className="text-xs text-muted-foreground">
                  {t(option.hintKey)}
                </Text>
              </View>
            </MenuItem>
          ))}
        </Menu>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  slot: {
    position: "absolute",
    top: 0,
    left: 0,
  },
});
