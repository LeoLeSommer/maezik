import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import LinkIcon from "@/features/home/components/widgets/LinkIcon";
import type { CardSize } from "@/features/home/helpers/gridLayout";
import {
  getLinkHost,
  getLinkLabel,
  normalizeLinkUrl,
} from "@/features/home/helpers/linkWidget";
import type { LinkWidgetData } from "@/features/home/helpers/widgets";
import useTheme from "@/shared/hooks/useTheme";

const FALLBACK_ICON_SIZE = 44;
const SQUARE_ICON_RATIO = 0.5;
const LABEL_MAX_LINES = 3;
const LABEL_LINE_HEIGHT = 24;

export type LinkWidgetProps = {
  widget: LinkWidgetData;
  size: CardSize;
  editing: boolean;
  focusUrlRequest?: number;
  onChangeLink: (link: LinkWidgetData) => void;
  onFocus?: () => void;
  onPressImage?: () => void;
  contentWidth?: number;
  contentHeight?: number;
};

export default function LinkWidget({
  widget,
  size,
  editing,
  focusUrlRequest,
  onChangeLink,
  onFocus,
  onPressImage,
  contentWidth = 0,
  contentHeight = 0,
}: LinkWidgetProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const urlRef = useRef<TextInput>(null);
  const url = normalizeLinkUrl(widget.url);
  const host = getLinkHost(widget.url);
  const label = getLinkLabel(widget);
  const isEmpty = url === "";
  const shortSide = Math.min(contentWidth, contentHeight);
  const isWide = size === "4x2";
  const isTall = size === "2x4";
  const isSquare = size === "2x2";
  const isIconOnly = size === "1x1";
  const allowsMultilineLabel = isWide || isTall;
  const [labelContentHeight, setLabelContentHeight] = useState(0);
  const labelHeight = Math.min(
    Math.max(labelContentHeight, LABEL_LINE_HEIGHT),
    LABEL_LINE_HEIGHT * LABEL_MAX_LINES,
  );
  const iconSize =
    shortSide > 0
      ? isSquare
        ? shortSide * SQUARE_ICON_RATIO
        : shortSide
      : FALLBACK_ICON_SIZE;

  useEffect(() => {
    if (focusUrlRequest === undefined) {
      return;
    }

    urlRef.current?.focus();
  }, [focusUrlRequest]);

  const handleOpen = useCallback(() => {
    if (url === "") {
      return;
    }

    void Linking.openURL(url).catch(() => {});
  }, [url]);

  const icon = (
    <LinkIcon fill={size === "1x1"} size={iconSize} widget={widget} />
  );
  const iconElement =
    editing && onPressImage && size !== "1x1" ? (
      <Pressable
        accessibilityLabel={t("home.linkWidgetImageLabel")}
        accessibilityRole="button"
        className="active:opacity-60"
        onPress={onPressImage}
      >
        {icon}
      </Pressable>
    ) : (
      icon
    );

  const arrow = !isEmpty ? (
    <Text aria-hidden className="text-lg font-semibold text-muted-foreground">
      ↗
    </Text>
  ) : null;

  const textBlock = editing ? (
    <View className="gap-1">
      {allowsMultilineLabel ? (
        <Text
          accessibilityElementsHidden
          aria-hidden
          className="text-base font-semibold"
          importantForAccessibility="no-hide-descendants"
          onLayout={(event) => {
            const nextHeight = event.nativeEvent.layout.height;

            setLabelContentHeight((current) =>
              current === nextHeight ? current : nextHeight,
            );
          }}
          pointerEvents="none"
          style={styles.labelMeasure}
        >
          {widget.label === ""
            ? t("home.linkWidgetTitlePlaceholder")
            : widget.label}
        </Text>
      ) : null}

      <TextInput
        accessibilityLabel={t("home.linkWidgetTitleLabel")}
        className="p-0 text-base font-semibold text-foreground outline-none"
        cursorColor={colors.primary}
        multiline={allowsMultilineLabel}
        onChangeText={(nextLabel) =>
          onChangeLink({ ...widget, label: nextLabel })
        }
        onFocus={onFocus}
        onSubmitEditing={() => urlRef.current?.focus()}
        placeholder={t("home.linkWidgetTitlePlaceholder")}
        placeholderTextColor={colors.mutedForeground}
        returnKeyType="next"
        selectionColor={colors.primary}
        style={[styles.input, allowsMultilineLabel && { height: labelHeight }]}
        value={widget.label}
      />

      <TextInput
        ref={urlRef}
        accessibilityLabel={t("home.linkWidgetUrlLabel")}
        autoCapitalize="none"
        autoCorrect={false}
        className="p-0 text-xs font-medium text-muted-foreground outline-none"
        cursorColor={colors.primary}
        keyboardType="url"
        onChangeText={(nextUrl) => onChangeLink({ ...widget, url: nextUrl })}
        onFocus={onFocus}
        placeholder={t("home.linkWidgetUrlPlaceholder")}
        placeholderTextColor={colors.mutedForeground}
        returnKeyType="done"
        selectionColor={colors.primary}
        style={styles.input}
        underlineColorAndroid="transparent"
        value={widget.url}
      />
    </View>
  ) : isEmpty ? (
    <View className="gap-1">
      <Text className="text-sm font-semibold text-muted-foreground">
        {t("home.linkWidgetEmpty")}
      </Text>
      <Text className="text-xs text-muted-foreground">
        {t("home.linkWidgetEmptyHint")}
      </Text>
    </View>
  ) : (
    <View className="gap-1">
      <Text
        className="text-base font-semibold text-foreground"
        numberOfLines={allowsMultilineLabel ? LABEL_MAX_LINES : 1}
      >
        {label}
      </Text>
      {host !== "" && host !== label ? (
        <Text
          className="text-xs font-medium text-muted-foreground"
          numberOfLines={1}
        >
          {host}
        </Text>
      ) : null}
    </View>
  );

  const body = isIconOnly ? (
    <View className="flex-1 items-center justify-center">{iconElement}</View>
  ) : isWide ? (
    <View className="flex-1 flex-row items-stretch gap-3">
      {iconElement}

      <View className="flex-1 justify-center">{textBlock}</View>
    </View>
  ) : isTall ? (
    <View className="flex-1 justify-between">
      {iconElement}

      {textBlock}
    </View>
  ) : (
    <View className="flex-1 justify-between">
      <View className="flex-row items-start justify-between">
        {iconElement}
        {arrow}
      </View>

      {textBlock}
    </View>
  );

  if (editing || isEmpty) {
    return body;
  }

  return (
    <Pressable
      accessibilityLabel={t("home.linkWidgetOpen", { name: label })}
      accessibilityRole="link"
      className="flex-1 active:opacity-60"
      onPress={handleOpen}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  input: {
    padding: 0,
    margin: 0,
    backgroundColor: "transparent",
  },
  labelMeasure: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
});
