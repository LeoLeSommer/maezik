import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Path, Svg } from "react-native-svg";

import { Palette } from "@/constants/theme";
import type { Rect } from "@/features/home/helpers/gridLayout";

const SPRING = { damping: 20, stiffness: 220, mass: 0.8 };

export type AddWidgetSlotProps = {
  rect: Rect;
  onPress: () => void;
};

export default function AddWidgetSlot({ rect, onPress }: AddWidgetSlotProps) {
  const { t } = useTranslation();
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

  return (
    <Animated.View
      entering={FadeIn.duration(160)}
      style={[styles.slot, animatedStyle]}
    >
      <Pressable
        accessibilityLabel={t("home.addWidget")}
        accessibilityRole="button"
        onPress={onPress}
        className="flex-1 items-center justify-center rounded-3xl border-2 border-dashed border-primary/25 bg-primary/5 active:scale-[0.98] active:bg-primary/10"
      >
        <View className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Svg fill="none" height={32} viewBox="0 0 24 24" width={32}>
            <Path
              d="M12 5v14M5 12h14"
              stroke={Palette.primary}
              strokeLinecap="round"
              strokeWidth={1.5}
            />
          </Svg>
        </View>
      </Pressable>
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
