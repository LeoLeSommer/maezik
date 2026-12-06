import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Circle, Path, Rect, Svg } from "react-native-svg";

import {
  LINK_CARD_SIZES,
  TEXT_CARD_SIZES,
  VIDEO_CARD_SIZES,
  type CardSize,
  type GridCard as GridCardModel,
} from "@/features/home/helpers/gridLayout";
import type {
  HomeWidget,
  LinkWidgetData,
  YoutubeWidgetData,
} from "@/features/home/helpers/widgets";
import useTheme from "@/shared/hooks/useTheme";

export const TEXT_TOOLBAR_WIDTH = 244;
export const LINK_TOOLBAR_WIDTH = 336;
export const VIDEO_TOOLBAR_WIDTH = 252;
export const TOOLBAR_HEIGHT = 48;

export type WidgetToolbarProps = {
  card: GridCardModel;
  widget: HomeWidget;
  x: number;
  y: number;
  width: number;
  onResize: (size: CardSize) => void;
  onChangeLink: (link: LinkWidgetData) => void;
  onChangeYoutube: (youtube: YoutubeWidgetData) => void;
  onPressLink: () => void;
  onPressImage: () => void;
  onPickVideo: () => void;
  onPressDelete: () => void;
};

export default function WidgetToolbar({
  card,
  widget,
  x,
  y,
  width,
  onResize,
  onChangeLink,
  onChangeYoutube,
  onPressLink,
  onPressImage,
  onPickVideo,
  onPressDelete,
}: WidgetToolbarProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [isEditingUrl, setIsEditingUrl] = useState(
    widget.type === "youtube" && widget.url === "",
  );
  const cardSizes =
    widget.type === "link"
      ? LINK_CARD_SIZES
      : widget.type === "video" || widget.type === "youtube"
        ? VIDEO_CARD_SIZES
        : TEXT_CARD_SIZES;
  const isLinkWidget = widget.type === "link";
  const isYoutubeWidget = widget.type === "youtube";
  const isIconOnlyLink = isLinkWidget && card.size === "1x1";
  const urlWidget =
    widget.type === "link" || widget.type === "youtube" ? widget : null;
  const showsUrlEditor =
    isEditingUrl &&
    urlWidget !== null &&
    (urlWidget.type === "youtube" || isIconOnlyLink);
  const linkIcon = (
    <Svg fill="none" height={17} viewBox="0 0 24 24" width={17}>
      <Path
        d="M9 17H7A5 5 0 0 1 7 7h2"
        stroke={colors.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <Path
        d="M15 7h2a5 5 0 1 1 0 10h-2"
        stroke={colors.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <Path
        d="M8 12h8"
        stroke={colors.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
    </Svg>
  );
  const deleteButton = (
    <Pressable
      accessibilityLabel={t("home.deleteWidget")}
      accessibilityRole="button"
      hitSlop={2}
      onPress={onPressDelete}
      className="h-9 w-9 items-center justify-center rounded-lg active:bg-destructive/10"
    >
      <Svg fill="none" height={17} viewBox="0 0 24 24" width={17}>
        <Path
          d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 5v6m4-6v6"
          stroke={colors.destructive}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    </Pressable>
  );

  return (
    <Animated.View
      entering={FadeIn.duration(120)}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        zIndex: 50,
        elevation: 8,
      }}
    >
      <View className="h-12 flex-row items-center rounded-2xl border border-border bg-card px-2 shadow-lg">
        {showsUrlEditor && urlWidget ? (
          <View className="flex-1 flex-row items-center gap-2">
            <TextInput
              accessibilityLabel={t(
                urlWidget.type === "youtube"
                  ? "home.youtubeWidgetUrlLabel"
                  : "home.linkWidgetUrlLabel",
              )}
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              className="flex-1 p-0 text-xs font-medium text-muted-foreground outline-none"
              cursorColor={colors.primary}
              keyboardType="url"
              onChangeText={(url) => {
                if (urlWidget.type === "link") {
                  onChangeLink({ ...urlWidget, url });
                } else {
                  onChangeYoutube({ ...urlWidget, url });
                }
              }}
              onSubmitEditing={() => setIsEditingUrl(false)}
              placeholder={t(
                urlWidget.type === "youtube"
                  ? "home.youtubeWidgetUrlPlaceholder"
                  : "home.linkWidgetUrlPlaceholder",
              )}
              placeholderTextColor={colors.mutedForeground}
              returnKeyType="done"
              selectionColor={colors.primary}
              style={styles.input}
              underlineColorAndroid="transparent"
              value={urlWidget.url}
            />

            <Pressable
              accessibilityLabel={t("home.linkWidgetEditDone")}
              accessibilityRole="button"
              hitSlop={2}
              onPress={() => setIsEditingUrl(false)}
              className="h-9 w-9 items-center justify-center rounded-lg bg-primary active:opacity-60"
            >
              <Text className="text-sm font-semibold text-primary-foreground">
                ✓
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View className="flex-row items-center gap-1">
              {cardSizes.map((size) => {
                const selected = card.size === size;
                const sizeLabel = size.replace("x", " × ");

                return (
                  <Pressable
                    key={size}
                    accessibilityLabel={t("home.setWidgetSize", {
                      size: sizeLabel,
                    })}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    hitSlop={2}
                    onPress={() => onResize(size)}
                    className={`h-9 w-10 items-center justify-center rounded-lg ${
                      selected ? "bg-primary" : "active:bg-muted"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        selected ? "text-primary-foreground" : "text-foreground"
                      }`}
                    >
                      {size.replace("x", "×")}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {isLinkWidget ? (
              <>
                <View className="mx-2 h-6 w-px bg-border" />

                <View className="flex-1 flex-row items-center justify-end gap-1">
                  <Pressable
                    accessibilityLabel={t("home.editLink")}
                    accessibilityRole="button"
                    hitSlop={2}
                    onPress={() => {
                      if (isIconOnlyLink) {
                        setIsEditingUrl(true);
                        return;
                      }

                      onPressLink();
                    }}
                    className="h-9 w-9 items-center justify-center rounded-lg active:bg-muted"
                  >
                    {linkIcon}
                  </Pressable>

                  <Pressable
                    accessibilityLabel={t("home.editLinkImage")}
                    accessibilityRole="button"
                    hitSlop={2}
                    onPress={onPressImage}
                    className="h-9 w-9 items-center justify-center rounded-lg active:bg-muted"
                  >
                    <Svg fill="none" height={17} viewBox="0 0 24 24" width={17}>
                      <Rect
                        height={18}
                        rx={2}
                        stroke={colors.foreground}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        width={18}
                        x={3}
                        y={3}
                      />
                      <Circle
                        cx={9}
                        cy={9}
                        r={2}
                        stroke={colors.foreground}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                      <Path
                        d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
                        stroke={colors.foreground}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </Svg>
                  </Pressable>
                </View>
              </>
            ) : null}

            {widget.type === "video" ? (
              <>
                <View className="mx-2 h-6 w-px bg-border" />

                <View className="flex-1 flex-row items-center justify-end gap-1">
                  <Pressable
                    accessibilityLabel={
                      widget.uri === ""
                        ? t("home.videoWidgetPick")
                        : t("home.videoWidgetReplace")
                    }
                    accessibilityRole="button"
                    hitSlop={2}
                    onPress={onPickVideo}
                    className="h-9 w-9 items-center justify-center rounded-lg active:bg-muted"
                  >
                    <Svg fill="none" height={17} viewBox="0 0 24 24" width={17}>
                      <Rect
                        height={10}
                        rx={2}
                        stroke={colors.foreground}
                        strokeLinejoin="round"
                        strokeWidth={2}
                        width={12}
                        x={2}
                        y={7}
                      />
                      <Path
                        d="m22 8-6 4 6 4V8Z"
                        stroke={colors.foreground}
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </Svg>
                  </Pressable>
                </View>
              </>
            ) : null}

            {isYoutubeWidget ? (
              <>
                <View className="mx-2 h-6 w-px bg-border" />

                <View className="flex-1 flex-row items-center justify-end gap-1">
                  <Pressable
                    accessibilityLabel={t("home.editLink")}
                    accessibilityRole="button"
                    hitSlop={2}
                    onPress={() => setIsEditingUrl(true)}
                    className="h-9 w-9 items-center justify-center rounded-lg active:bg-muted"
                  >
                    {linkIcon}
                  </Pressable>
                </View>
              </>
            ) : null}

            <View className="mx-2 h-6 w-px bg-border" />
            {deleteButton}
          </>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 0,
    margin: 0,
    backgroundColor: "transparent",
  },
});
