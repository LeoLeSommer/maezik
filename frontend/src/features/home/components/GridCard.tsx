import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  type PanGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";

import { Palette } from "@/constants/theme";
import type { GridCard as GridCardModel } from "@/features/home/helpers/gridLayout";
import type {
  HomeWidget,
  LinkWidgetData,
  VideoWidgetData,
  YoutubeWidgetData,
} from "@/features/home/helpers/widgets";

import WidgetRenderer from "./widgets/WidgetRenderer";

const SPRING = { damping: 20, stiffness: 210, mass: 0.8 };
const CARD_CONTENT_INSET = 34; // 1px border + 16px padding on each side.

function ignoreTextChange() {}

function ignoreLinkChange() {}

function ignoreVideoChange() {}

function ignoreYoutubeChange() {}

export type GridCardProps = {
  card: GridCardModel;
  widget: HomeWidget;
  x: number;
  y: number;
  width: number;
  height: number;
  gesture?: PanGesture;
  onChangeWidgetText?: (text: string) => void;
  onChangeWidgetLink?: (link: LinkWidgetData) => void;
  onChangeWidgetVideo?: (video: VideoWidgetData) => void;
  onChangeWidgetYoutube?: (youtube: YoutubeWidgetData) => void;
  onWidgetFitted?: (fontSize: number) => void;
  onActivate?: (cardId: string) => void;
  onPressImage?: (cardId: string) => void;
  initialWidgetFontSize?: number;
  focusUrlRequest?: number;
  editing?: boolean;
  active?: boolean;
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
  onChangeWidgetText,
  onChangeWidgetLink,
  onChangeWidgetVideo,
  onChangeWidgetYoutube,
  onWidgetFitted,
  onActivate,
  onPressImage,
  initialWidgetFontSize,
  focusUrlRequest,
  editing = false,
  active = false,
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
  const cardNumber = card.id.replace("card-", "");
  const isFullBleed =
    (widget.type === "link" && card.size === "1x1") ||
    widget.type === "video" ||
    widget.type === "youtube";
  const contentInset = isFullBleed ? 0 : CARD_CONTENT_INSET;
  const contentWidth = Math.max(0, width - contentInset);
  const contentHeight = Math.max(0, height - contentInset);
  const disabledGesture = useMemo(() => Gesture.Pan().enabled(false), []);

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

  const body = (
    <View
      className={
        isFullBleed
          ? "flex-1 overflow-hidden rounded-3xl"
          : "flex-1 overflow-hidden rounded-3xl border border-border p-4"
      }
    >
      <WidgetRenderer
        accessibilityLabel={t("home.textWidgetLabel", {
          number: cardNumber,
        })}
        contentHeight={contentHeight}
        contentWidth={contentWidth}
        editing={editing}
        focusUrlRequest={focusUrlRequest}
        initialFontSize={initialWidgetFontSize}
        onChangeLink={onChangeWidgetLink ?? ignoreLinkChange}
        onChangeText={onChangeWidgetText ?? ignoreTextChange}
        onChangeVideo={onChangeWidgetVideo ?? ignoreVideoChange}
        onChangeYoutube={onChangeWidgetYoutube ?? ignoreYoutubeChange}
        onFittedFontSize={onWidgetFitted}
        onFocusWidget={onActivate ? () => onActivate(card.id) : undefined}
        onPressImage={onPressImage ? () => onPressImage(card.id) : undefined}
        placeholder={t("home.textWidgetPlaceholder")}
        size={card.size}
        widget={widget}
      />
    </View>
  );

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
      {editing && onActivate ? (
        <Pressable
          accessible={false}
          className="flex-1"
          onPress={() => onActivate(card.id)}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}

      {!overlay && editing && active ? (
        <View pointerEvents="none" style={styles.activeRing} />
      ) : null}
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
  activeRing: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Palette.primary,
  },
});
