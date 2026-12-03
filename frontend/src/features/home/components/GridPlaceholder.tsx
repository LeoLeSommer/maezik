import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import type { Rect } from "@/features/home/helpers/gridLayout";

const SPRING = { damping: 20, stiffness: 220, mass: 0.8 };

export type GridPlaceholderProps = {
  rect: Rect;
};

export default function GridPlaceholder({ rect }: GridPlaceholderProps) {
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
      pointerEvents="none"
      style={[styles.placeholder, animatedStyle]}
    >
      <View className="flex-1 rounded-3xl border-2 border-dashed border-primary/50 bg-primary/10" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    position: "absolute",
    top: 0,
    left: 0,
  },
});
