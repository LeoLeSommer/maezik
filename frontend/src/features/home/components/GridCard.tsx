import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  type PanGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { Palette } from "@/constants/theme";
import type { GridCard as GridCardModel } from "@/features/home/helpers/gridLayout";
import type { HomeWidget } from "@/features/home/helpers/widgets";

import WidgetRenderer from "./widgets/WidgetRenderer";

const SPRING = { damping: 20, stiffness: 210, mass: 0.8 };
const CHROME_FADE_MS = 150;

function ignoreTextChange() {}

export type GridCardProps = {
  card: GridCardModel;
  widget: HomeWidget;
  x: number;
  y: number;
  width: number;
  height: number;
  gesture?: PanGesture;
  onPressSize?: (cardId: string) => void;
  onChangeWidgetText?: (text: string) => void;
  onWidgetFitted?: (fontSize: number) => void;
  initialWidgetFontSize?: number;
  editing?: boolean;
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
  widget,
  x,
  y,
  width,
  height,
  gesture,
  onPressSize,
  onChangeWidgetText,
  onWidgetFitted,
  initialWidgetFontSize,
  editing = false,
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
  const chromeOpacity = useSharedValue(editing ? 1 : 0);
  const disabledGesture = useMemo(() => Gesture.Pan().enabled(false), []);

  useEffect(() => {
    chromeOpacity.value = withTiming(editing ? 1 : 0, {
      duration: CHROME_FADE_MS,
    });
  }, [chromeOpacity, editing]);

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

  const chromeStyle = useAnimatedStyle(() => ({
    opacity: chromeOpacity.value,
  }));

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
      <View className="flex-1 overflow-hidden rounded-3xl border border-border p-4">
        <WidgetRenderer
          accessibilityLabel={t("home.textWidgetLabel", {
            number: cardNumber,
          })}
          editing={editing}
          initialFontSize={initialWidgetFontSize}
          onChangeText={onChangeWidgetText ?? ignoreTextChange}
          onFittedFontSize={onWidgetFitted}
          placeholder={t("home.textWidgetPlaceholder")}
          widget={widget}
        />

        {!overlay ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[styles.editRing, chromeStyle]}
            />
            <Animated.View
              accessibilityElementsHidden={!editing}
              aria-hidden={!editing}
              importantForAccessibility={
                editing ? "auto" : "no-hide-descendants"
              }
              pointerEvents={editing ? "auto" : "none"}
              style={[styles.resizeChrome, chromeStyle]}
            >
              <Pressable
                accessibilityLabel={t("home.resizeCard")}
                accessibilityRole="button"
                disabled={disabled}
                hitSlop={4}
                onPress={() => onPressSize?.(card.id)}
                tabIndex={editing ? 0 : -1}
                className="h-11 flex-row items-center gap-2 rounded-full border border-border bg-card px-3 shadow-sm active:scale-95"
              >
                <Text className="text-xs font-semibold text-foreground">
                  {sizeLabel}
                </Text>
                <Text
                  aria-hidden
                  className="text-base font-semibold text-muted-foreground"
                >
                  ⤢
                </Text>
              </Pressable>
            </Animated.View>
          </>
        ) : null}
      </View>
    </Animated.View>
  );

  if (overlay) {
    return content;
  }

  return (
    <GestureDetector gesture={gesture ?? disabledGesture}>
      {content}
    </GestureDetector>
  );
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
  editRing: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Palette.primary,
  },
  resizeChrome: {
    position: "absolute",
    right: 12,
    bottom: 12,
    zIndex: 10,
  },
});
