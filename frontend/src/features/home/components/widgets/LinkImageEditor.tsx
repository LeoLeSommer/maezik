/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutable. */
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import LinkIcon from "@/features/home/components/widgets/LinkIcon";
import { getFaviconUrl } from "@/features/home/helpers/linkWidget";
import type {
  LinkWidgetData,
  LinkWidgetImage,
} from "@/features/home/helpers/widgets";
import useTheme from "@/shared/hooks/useTheme";

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const ZOOM_STEP = 0.5;
const CROP_MAX_SIZE = 300;
const CROP_MARGIN = 64;
const ANIMATION_MS = 150;

type ImageSource = "favicon" | "custom";
type PointerEvent = Parameters<NonNullable<ViewProps["onPointerDown"]>>[0];

type WebDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
};

export type LinkImageEditorProps = {
  url: string;
  label: string;
  image?: LinkWidgetImage;
  onCancel: () => void;
  onApply: (image?: LinkWidgetImage) => void;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export default function LinkImageEditor({
  url,
  label,
  image,
  onCancel,
  onApply,
}: LinkImageEditorProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [initialWindowHeight] = useState(windowHeight);
  const cropSize = Math.max(
    160,
    Math.min(
      windowWidth - CROP_MARGIN,
      initialWindowHeight * 0.35,
      CROP_MAX_SIZE,
    ),
  );
  const faviconUri = getFaviconUrl(url);
  const [source, setSource] = useState<ImageSource>(
    image ? "custom" : "favicon",
  );
  const [imageInput, setImageInput] = useState(image?.uri ?? "");
  const [activeUri, setActiveUri] = useState(image?.uri ?? "");
  const [imageError, setImageError] = useState(false);
  const initialScale = image?.scale ?? 1;
  const initialX = (image?.offsetX ?? 0) * cropSize;
  const initialY = (image?.offsetY ?? 0) * cropSize;
  const scale = useSharedValue(initialScale);
  const offsetX = useSharedValue(initialX);
  const offsetY = useSharedValue(initialY);
  const startScale = useSharedValue(initialScale);
  const startX = useSharedValue(initialX);
  const startY = useSharedValue(initialY);
  const webDrag = useRef<WebDrag | null>(null);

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
      const limit = (cropSize * (scale.value - 1)) / 2;

      offsetX.value = Math.min(
        limit,
        Math.max(-limit, startX.value + event.translationX),
      );
      offsetY.value = Math.min(
        limit,
        Math.max(-limit, startY.value + event.translationY),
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
      const ratio = nextScale / startScale.value;
      const focalX = event.focalX - cropSize / 2;
      const focalY = event.focalY - cropSize / 2;
      const limit = (cropSize * (nextScale - 1)) / 2;
      const nextX = focalX + (startX.value - focalX) * ratio;
      const nextY = focalY + (startY.value - focalY) * ratio;

      scale.value = nextScale;
      offsetX.value = Math.min(limit, Math.max(-limit, nextX));
      offsetY.value = Math.min(limit, Math.max(-limit, nextY));
    });

  const cropGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const resetCrop = () => {
    scale.value = withTiming(1, { duration: ANIMATION_MS });
    offsetX.value = withTiming(0, { duration: ANIMATION_MS });
    offsetY.value = withTiming(0, { duration: ANIMATION_MS });
  };

  const changeZoom = (delta: number) => {
    const nextScale = clamp(scale.value + delta, MIN_SCALE, MAX_SCALE);
    const limit = (cropSize * (nextScale - 1)) / 2;

    scale.value = withTiming(nextScale, { duration: ANIMATION_MS });
    offsetX.value = withTiming(clamp(offsetX.value, -limit, limit), {
      duration: ANIMATION_MS,
    });
    offsetY.value = withTiming(clamp(offsetY.value, -limit, limit), {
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

    const limit = (cropSize * (scale.value - 1)) / 2;

    offsetX.value = clamp(
      drag.startOffsetX + (event.nativeEvent.pageX - drag.startX),
      -limit,
      limit,
    );
    offsetY.value = clamp(
      drag.startOffsetY + (event.nativeEvent.pageY - drag.startY),
      -limit,
      limit,
    );
  };

  const handlePointerUp = () => {
    webDrag.current = null;
  };

  const loadCustomImage = () => {
    const nextUri = imageInput.trim();

    if (nextUri === "") {
      return;
    }

    setImageError(false);
    setActiveUri(nextUri);
    resetCrop();
  };

  const hasPendingImage = imageInput.trim() !== activeUri;
  const canApply =
    source === "favicon" ||
    (activeUri !== "" && !imageError && !hasPendingImage);

  const handleApply = () => {
    if (!canApply) {
      return;
    }

    if (source === "favicon") {
      onApply(undefined);
      return;
    }

    onApply({
      uri: activeUri,
      scale: clamp(scale.value, MIN_SCALE, MAX_SCALE),
      offsetX: offsetX.value / cropSize,
      offsetY: offsetY.value / cropSize,
    });
  };

  const faviconWidget: LinkWidgetData = { type: "link", url, label };
  const showCrop = source === "custom" && activeUri !== "" && !imageError;

  return (
    <Modal animationType="fade" onRequestClose={onCancel} transparent visible>
      <View className="flex-1 items-center justify-center bg-black/60 p-4 max-w-screen">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboard}
        >
          <View
            className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card"
            style={styles.card}
          >
            <ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.scroll}
            >
              <View className="flex-row items-center justify-between gap-4">
                <View className="flex-1 gap-0.5">
                  <Text className="text-base font-semibold text-foreground">
                    {t("home.imageEditorTitle")}
                  </Text>
                  {label !== "" ? (
                    <Text
                      className="text-xs text-muted-foreground"
                      numberOfLines={1}
                    >
                      {label}
                    </Text>
                  ) : null}
                </View>
                <Pressable
                  accessibilityLabel={t("home.imageClose")}
                  accessibilityRole="button"
                  hitSlop={4}
                  onPress={onCancel}
                  className="h-9 w-9 items-center justify-center rounded-full bg-muted active:scale-95"
                >
                  <Text className="text-sm font-semibold text-foreground">
                    ✕
                  </Text>
                </Pressable>
              </View>

              <View className="flex-row rounded-xl bg-muted p-1">
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: source === "favicon" }}
                  onPress={() => setSource("favicon")}
                  className={`h-9 flex-1 items-center justify-center rounded-lg ${
                    source === "favicon" ? "bg-card shadow-sm" : ""
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      source === "favicon"
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {t("home.imageSourceFavicon")}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: source === "custom" }}
                  onPress={() => setSource("custom")}
                  className={`h-9 flex-1 items-center justify-center rounded-lg ${
                    source === "custom" ? "bg-card shadow-sm" : ""
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      source === "custom"
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {t("home.imageSourceCustom")}
                  </Text>
                </Pressable>
              </View>

              {source === "favicon" ? (
                <View className="items-center gap-3 py-2">
                  <LinkIcon size={96} widget={faviconWidget} />
                  <Text className="text-center text-xs text-muted-foreground">
                    {faviconUri === ""
                      ? t("home.imageNoFavicon")
                      : t("home.imageFaviconHint")}
                  </Text>
                </View>
              ) : (
                <View className="w-full gap-3">
                  <View className="flex-row items-center gap-2">
                    <TextInput
                      accessibilityLabel={t("home.imageUrlLabel")}
                      autoCapitalize="none"
                      autoCorrect={false}
                      className="h-10 flex-1 rounded-xl bg-muted px-3 text-sm text-foreground outline-none"
                      keyboardType="url"
                      onChangeText={setImageInput}
                      onSubmitEditing={loadCustomImage}
                      placeholder={t("home.imageUrlPlaceholder")}
                      placeholderTextColor={colors.mutedForeground}
                      returnKeyType="go"
                      style={styles.input}
                      value={imageInput}
                    />
                    <Pressable
                      accessibilityRole="button"
                      disabled={imageInput.trim() === ""}
                      onPress={loadCustomImage}
                      className={`h-10 items-center justify-center rounded-xl px-3 active:scale-95 ${
                        imageInput.trim() === "" ? "bg-muted" : "bg-secondary"
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold ${
                          imageInput.trim() === ""
                            ? "text-muted-foreground"
                            : "text-secondary-foreground"
                        }`}
                      >
                        {t("home.imageLoad")}
                      </Text>
                    </Pressable>
                  </View>

                  {showCrop ? (
                    <View className="w-full items-center gap-2">
                      <Text className="w-full text-xs text-muted-foreground">
                        {t("home.imageCropHint")}
                      </Text>

                      <GestureDetector gesture={cropGesture}>
                        <View
                          className="touch-none select-none overflow-hidden bg-black"
                          onPointerCancel={
                            Platform.OS === "web" ? handlePointerUp : undefined
                          }
                          onPointerDown={
                            Platform.OS === "web"
                              ? handlePointerDown
                              : undefined
                          }
                          onPointerMove={
                            Platform.OS === "web"
                              ? handlePointerMove
                              : undefined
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
                            borderRadius: 24,
                          }}
                        >
                          <Animated.Image
                            onError={() => setImageError(true)}
                            onLoad={() => setImageError(false)}
                            resizeMode="cover"
                            source={{ uri: activeUri }}
                            style={[
                              { width: cropSize, height: cropSize },
                              animatedImageStyle,
                            ]}
                          />

                          <View style={StyleSheet.absoluteFill} />

                          <View
                            pointerEvents="none"
                            style={StyleSheet.absoluteFill}
                          >
                            <View className="absolute bottom-0 left-1/3 top-0 w-px bg-white/30" />
                            <View className="absolute bottom-0 right-1/3 top-0 w-px bg-white/30" />
                            <View className="absolute left-0 right-0 top-1/3 h-px bg-white/30" />
                            <View className="absolute bottom-1/3 left-0 right-0 h-px bg-white/30" />
                            <View className="absolute inset-0 rounded-3xl border border-white/50" />
                          </View>

                          <View className="absolute bottom-2 left-0 right-0 items-center">
                            <View className="flex-row items-center gap-1 rounded-full bg-black/60 px-2 py-1">
                              <Pressable
                                accessibilityLabel={t("home.imageReset")}
                                accessibilityRole="button"
                                onPress={resetCrop}
                                className="h-8 w-8 items-center justify-center rounded-full active:bg-white/20"
                              >
                                <Text className="text-sm font-semibold text-white">
                                  ↺
                                </Text>
                              </Pressable>

                              <Pressable
                                accessibilityLabel={t("home.imageZoomOut")}
                                accessibilityRole="button"
                                onPress={() => changeZoom(-ZOOM_STEP)}
                                className="h-8 w-8 items-center justify-center rounded-full active:bg-white/20"
                              >
                                <Text className="text-base font-semibold text-white">
                                  −
                                </Text>
                              </Pressable>

                              <Pressable
                                accessibilityLabel={t("home.imageZoomIn")}
                                accessibilityRole="button"
                                onPress={() => changeZoom(ZOOM_STEP)}
                                className="h-8 w-8 items-center justify-center rounded-full active:bg-white/20"
                              >
                                <Text className="text-base font-semibold text-white">
                                  +
                                </Text>
                              </Pressable>
                            </View>
                          </View>
                        </View>
                      </GestureDetector>
                    </View>
                  ) : (
                    <View
                      className="items-center justify-center self-center rounded-3xl bg-muted"
                      style={{ width: cropSize, height: cropSize }}
                    >
                      <Text className="px-6 text-center text-xs text-muted-foreground">
                        {imageError
                          ? t("home.imageLoadError")
                          : t("home.imageEmpty")}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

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
                disabled={!canApply}
                onPress={handleApply}
                className={`h-10 justify-center rounded-xl px-4 active:scale-95 ${
                  canApply ? "bg-primary" : "bg-muted"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    canApply
                      ? "text-primary-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {t("home.imageApply")}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    maxHeight: "90%",
  },
  content: {
    padding: 16,
    gap: 16,
  },
  scroll: {
    flexShrink: 1,
  },
  input: {
    paddingVertical: 0,
  },
});
