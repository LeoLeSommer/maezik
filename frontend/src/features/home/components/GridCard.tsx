import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, type PanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";

import type { GridCard as GridCardModel } from "@/features/home/helpers/gridLayout";

const SPRING = { damping: 20, stiffness: 210, mass: 0.8 };

export type GridCardProps = {
  card: GridCardModel;
  x: number;
  y: number;
  width: number;
  height: number;
  gesture?: PanGesture;
  onPressSize?: (cardId: string) => void;
  disabled?: boolean;
  hidden?: boolean;
  overlay?: boolean;
  overlayX?: SharedValue<number>;
  overlayY?: SharedValue<number>;
  overlayWidth?: SharedValue<number>;
  overlayHeight?: SharedValue<number>;
  overlayScale?: SharedValue<number>;
};

export default function GridCard({
  card,
  x,
  y,
  width,
  height,
  gesture,
  onPressSize,
  disabled = false,
  hidden = false,
  overlay = false,
  overlayX,
  overlayY,
  overlayWidth,
  overlayHeight,
  overlayScale,
}: GridCardProps) {
  const { t } = useTranslation();
  const sizeLabel = card.size.replace("x", " × ");
  const cardNumber = card.id.replace("card-", "");

  const animatedStyle = useAnimatedStyle(() => {
    if (
      overlay &&
      overlayX &&
      overlayY &&
      overlayWidth &&
      overlayHeight &&
      overlayScale
    ) {
      return {
        width: overlayWidth.value,
        height: overlayHeight.value,
        transform: [
          { translateX: overlayX.value },
          { translateY: overlayY.value },
          { scale: overlayScale.value },
        ],
      };
    }

    return {
      width: withSpring(width, SPRING),
      height: withSpring(height, SPRING),
      transform: [
        { translateX: withSpring(x, SPRING) },
        { translateY: withSpring(y, SPRING) },
      ],
    };
  }, [height, overlay, width, x, y]);

  const content = (
    <Animated.View
      collapsable={false}
      pointerEvents={overlay ? "none" : "auto"}
      style={[
        styles.card,
        overlay ? styles.overlay : styles.placed,
        hidden && styles.hidden,
        animatedStyle,
      ]}
    >
      <View className="flex-1 justify-between overflow-hidden rounded-3xl border border-border p-4">
        <View className="flex-row items-center justify-between gap-2">
          <Text
            className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
            numberOfLines={1}
          >
            {t("home.cardLabel", { number: cardNumber })}
          </Text>
          <View className="rounded-full bg-surface px-2 py-1">
            <Text className="text-xs font-semibold text-surface-foreground">
              {sizeLabel}
            </Text>
          </View>
        </View>

        <View className="flex-row items-end justify-between gap-2">
          <Text className="text-3xl font-bold text-foreground">
            {sizeLabel}
          </Text>
          {!overlay ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("home.resizeCard")}
              disabled={disabled}
              onPress={() => onPressSize?.(card.id)}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-secondary active:scale-95"
            >
              <Text className="text-lg font-semibold text-secondary-foreground">
                ⤢
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );

  if (overlay || !gesture) {
    return content;
  }

  return <GestureDetector gesture={gesture}>{content}</GestureDetector>;
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
  },
  hidden: {
    opacity: 0,
  },
  placed: {
    shadowColor: "#242A2E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  overlay: {
    zIndex: 100,
    shadowColor: "#242A2E",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 16,
  },
});
