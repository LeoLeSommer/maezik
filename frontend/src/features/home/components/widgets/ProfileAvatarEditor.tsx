/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutable. */
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import type { ProfileAvatar } from "@/features/home/helpers/profile";

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const ZOOM_STEP = 0.5;
const CROP_MIN_SIZE = 160;
const CROP_MAX_SIZE = 300;
const CROP_MARGIN = 64;
const ANIMATION_MS = 150;

type PointerEvent = Parameters<NonNullable<ViewProps["onPointerDown"]>>[0];

type WebDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
};

export type ProfileAvatarEditorProps = {
  uri: string;
  onCancel: () => void;
  onApply: (avatar: ProfileAvatar) => void;
};

function clamp(value: number, min: number, max: number): number {
  "worklet";

  return Math.min(max, Math.max(min, value));
}

function getPanLimit(
  baseSize: number,
  cropSize: number,
  scale: number,
): number {
  "worklet";

  // Offsets are applied before the scale, so the rendered shift is `offset * scale`.
  return Math.max(0, (baseSize * scale - cropSize) / (2 * scale));
}

export default function ProfileAvatarEditor({
  uri,
  onCancel,
  onApply,
}: ProfileAvatarEditorProps) {
  const { t } = useTranslation();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [initialWindowHeight] = useState(windowHeight);
  const cropSize = Math.max(
    CROP_MIN_SIZE,
    Math.min(
      windowWidth - CROP_MARGIN,
      initialWindowHeight * 0.35,
      CROP_MAX_SIZE,
    ),
  );
  const [imageError, setImageError] = useState(false);
  const [imageSize, setImageSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const scale = useSharedValue(1);
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const startScale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const webDrag = useRef<WebDrag | null>(null);
  const zoomTarget = useSharedValue(1);
  const imageBaseWidth = useSharedValue(cropSize);
  const imageBaseHeight = useSharedValue(cropSize);

  useEffect(() => {
    let cancelled = false;

    Image.getSize(
      uri,
      (width, height) => {
        if (!cancelled && width > 0 && height > 0) {
          setImageSize({ width, height });
        }
      },
      () => {},
    );

    return () => {
      cancelled = true;
    };
  }, [uri]);

  const coverScale = imageSize
    ? Math.max(cropSize / imageSize.width, cropSize / imageSize.height)
    : 1;
  const displayWidth = imageSize ? imageSize.width * coverScale : cropSize;
  const displayHeight = imageSize ? imageSize.height * coverScale : cropSize;

  useEffect(() => {
    imageBaseWidth.value = displayWidth;
    imageBaseHeight.value = displayHeight;
  }, [displayHeight, displayWidth, imageBaseHeight, imageBaseWidth]);

  const animatedImageStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: offsetX.value },
      { translateY: offsetY.value },
    ],
  }));

  const panGesture = Gesture.Pan()
    .enabled(Platform.OS !== "web")
    .onStart(() => {
      startX.value = offsetX.value;
      startY.value = offsetY.value;
    })
    .onUpdate((event) => {
      const limitX = getPanLimit(imageBaseWidth.value, cropSize, scale.value);
      const limitY = getPanLimit(imageBaseHeight.value, cropSize, scale.value);

      offsetX.value = clamp(
        startX.value + event.translationX / scale.value,
        -limitX,
        limitX,
      );
      offsetY.value = clamp(
        startY.value + event.translationY / scale.value,
        -limitY,
        limitY,
      );
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      startScale.value = scale.value;
      startX.value = offsetX.value;
      startY.value = offsetY.value;
    })
    .onUpdate((event) => {
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, startScale.value * event.scale),
      );
      const focalX = event.focalX - cropSize / 2;
      const focalY = event.focalY - cropSize / 2;
      const limitX = getPanLimit(imageBaseWidth.value, cropSize, nextScale);
      const limitY = getPanLimit(imageBaseHeight.value, cropSize, nextScale);
      const focusShift = 1 / nextScale - 1 / startScale.value;
      const nextX = startX.value + focalX * focusShift;
      const nextY = startY.value + focalY * focusShift;

      scale.value = nextScale;
      offsetX.value = clamp(nextX, -limitX, limitX);
      offsetY.value = clamp(nextY, -limitY, limitY);
      zoomTarget.value = nextScale;
    });

  const cropGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const resetCrop = () => {
    zoomTarget.value = 1;
    scale.value = withTiming(1, { duration: ANIMATION_MS });
    offsetX.value = withTiming(0, { duration: ANIMATION_MS });
    offsetY.value = withTiming(0, { duration: ANIMATION_MS });
  };

  const changeZoom = (delta: number) => {
    const nextScale = clamp(zoomTarget.value + delta, MIN_SCALE, MAX_SCALE);
    const limitX = getPanLimit(imageBaseWidth.value, cropSize, nextScale);
    const limitY = getPanLimit(imageBaseHeight.value, cropSize, nextScale);

    zoomTarget.value = nextScale;
    scale.value = withTiming(nextScale, { duration: ANIMATION_MS });
    offsetX.value = withTiming(clamp(offsetX.value, -limitX, limitX), {
      duration: ANIMATION_MS,
    });
    offsetY.value = withTiming(clamp(offsetY.value, -limitY, limitY), {
      duration: ANIMATION_MS,
    });
  };

  const handlePointerDown = (event: PointerEvent) => {
    const { pointerId, pageX, pageY } = event.nativeEvent;

    webDrag.current = {
      pointerId,
      startX: pageX,
      startY: pageY,
      startOffsetX: offsetX.value,
      startOffsetY: offsetY.value,
    };
  };

  const handlePointerMove = (event: PointerEvent) => {
    const drag = webDrag.current;

    if (!drag || drag.pointerId !== event.nativeEvent.pointerId) {
      return;
    }

    const limitX = getPanLimit(imageBaseWidth.value, cropSize, scale.value);
    const limitY = getPanLimit(imageBaseHeight.value, cropSize, scale.value);

    offsetX.value = clamp(
      drag.startOffsetX + (event.nativeEvent.pageX - drag.startX) / scale.value,
      -limitX,
      limitX,
    );
    offsetY.value = clamp(
      drag.startOffsetY + (event.nativeEvent.pageY - drag.startY) / scale.value,
      -limitY,
      limitY,
    );
  };

  const handlePointerUp = () => {
    webDrag.current = null;
  };

  const handleApply = () => {
    if (imageError) {
      return;
    }

    const nextScale = clamp(zoomTarget.value, MIN_SCALE, MAX_SCALE);
    const limitX = getPanLimit(imageBaseWidth.value, cropSize, nextScale);
    const limitY = getPanLimit(imageBaseHeight.value, cropSize, nextScale);

    onApply({
      uri,
      scale: nextScale,
      offsetX: clamp(offsetX.value, -limitX, limitX) / cropSize,
      offsetY: clamp(offsetY.value, -limitY, limitY) / cropSize,
      aspectRatio: imageSize ? imageSize.width / imageSize.height : 1,
    });
  };

  return (
    <Modal animationType="fade" onRequestClose={onCancel} transparent visible>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className="flex-1 items-center justify-center bg-black/60 p-4 max-w-screen">
          <View className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card">
            <View className="flex-row items-center justify-between gap-4 px-4 pt-4">
              <Text className="text-base font-semibold text-foreground">
                {t("home.profileAvatarLabel")}
              </Text>

              <Pressable
                accessibilityLabel={t("home.imageClose")}
                accessibilityRole="button"
                hitSlop={4}
                onPress={onCancel}
                className="h-9 w-9 items-center justify-center rounded-full bg-muted active:scale-95"
              >
                <Text className="text-sm font-semibold text-foreground">✕</Text>
              </Pressable>
            </View>

            <View className="items-center gap-3 px-4 py-4">
              <GestureDetector gesture={cropGesture}>
                <View
                  className="touch-none select-none overflow-hidden bg-muted"
                  onPointerCancel={
                    Platform.OS === "web" ? handlePointerUp : undefined
                  }
                  onPointerDown={
                    Platform.OS === "web" ? handlePointerDown : undefined
                  }
                  onPointerMove={
                    Platform.OS === "web" ? handlePointerMove : undefined
                  }
                  onPointerLeave={
                    Platform.OS === "web" ? handlePointerUp : undefined
                  }
                  onPointerUp={
                    Platform.OS === "web" ? handlePointerUp : undefined
                  }
                  style={{
                    width: cropSize,
                    height: cropSize,
                    borderRadius: cropSize / 2,
                  }}
                >
                  <Animated.Image
                    onError={() => setImageError(true)}
                    onLoad={() => setImageError(false)}
                    resizeMode="cover"
                    source={{ uri }}
                    style={[
                      {
                        position: "absolute",
                        left: (cropSize - displayWidth) / 2,
                        top: (cropSize - displayHeight) / 2,
                        width: displayWidth,
                        height: displayHeight,
                      },
                      animatedImageStyle,
                    ]}
                  />

                  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                    <View className="absolute inset-0 rounded-full border-4 border-white/70" />
                  </View>

                  {imageError ? (
                    <View className="absolute inset-0 items-center justify-center bg-muted px-6">
                      <Text className="text-center text-xs text-muted-foreground">
                        {t("home.imageLoadError")}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </GestureDetector>

              <View className="flex-row items-center gap-1 rounded-full bg-muted px-2 py-1">
                <Pressable
                  accessibilityLabel={t("home.imageReset")}
                  accessibilityRole="button"
                  onPress={resetCrop}
                  className="h-9 w-9 items-center justify-center rounded-full active:bg-card"
                >
                  <Text className="text-sm font-semibold text-foreground">
                    ↺
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityLabel={t("home.imageZoomOut")}
                  accessibilityRole="button"
                  onPress={() => changeZoom(-ZOOM_STEP)}
                  className="h-9 w-9 items-center justify-center rounded-full active:bg-card"
                >
                  <Text className="text-base font-semibold text-foreground">
                    −
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityLabel={t("home.imageZoomIn")}
                  accessibilityRole="button"
                  onPress={() => changeZoom(ZOOM_STEP)}
                  className="h-9 w-9 items-center justify-center rounded-full active:bg-card"
                >
                  <Text className="text-base font-semibold text-foreground">
                    +
                  </Text>
                </Pressable>
              </View>

              <Text className="text-center text-xs text-muted-foreground">
                {t("home.imageCropHint")}
              </Text>
            </View>

            <View className="flex-row items-center justify-end gap-2 border-t border-border px-4 pb-4 pt-3">
              <Pressable
                accessibilityRole="button"
                onPress={onCancel}
                className="h-10 justify-center rounded-xl px-4 active:bg-muted"
              >
                <Text className="text-sm font-semibold text-foreground">
                  {t("home.imageCancel")}
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={imageError}
                onPress={handleApply}
                className={`h-10 justify-center rounded-xl px-4 active:scale-95 ${
                  imageError ? "bg-muted" : "bg-primary"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    imageError
                      ? "text-muted-foreground"
                      : "text-primary-foreground"
                  }`}
                >
                  {t("home.imageApply")}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
