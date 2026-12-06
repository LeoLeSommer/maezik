import { useCallback, useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import FitMeasurer from "@/features/home/components/widgets/FitMeasurer";
import {
  EMPTY_WIDGET_FONT_SIZE,
  getWidgetTextStyle,
  WIDGET_LINE_HEIGHT_RATIO,
} from "@/features/home/helpers/textFit";
import useTheme from "@/shared/hooks/useTheme";

const LAYOUT_SETTLE_MS = 100;
const FONT_SIZE_ANIMATION_MS = 140;
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

type Box = {
  width: number;
  height: number;
};

export type TextWidgetProps = {
  text: string;
  editing: boolean;
  onChangeText: (text: string) => void;
  onFittedFontSize?: (fontSize: number) => void;
  onFocus?: () => void;
  initialFontSize?: number;
  accessibilityLabel: string;
  placeholder: string;
};

export default function TextWidget({
  text,
  editing,
  onChangeText,
  onFittedFontSize,
  onFocus,
  initialFontSize,
  accessibilityLabel,
  placeholder,
}: TextWidgetProps) {
  const { colors } = useTheme();
  const [box, setBox] = useState<Box>({ width: 0, height: 0 });
  const [fontSize, setFontSize] = useState<number | null>(
    initialFontSize ?? null,
  );
  const [growthPending, setGrowthPending] = useState(false);
  const boxRef = useRef(box);
  const layoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animatedFontSize = useSharedValue(fontSize ?? EMPTY_WIDGET_FONT_SIZE);
  const previousFontSize = useRef<number | null>(fontSize);

  useEffect(() => {
    if (fontSize === null) {
      previousFontSize.current = null;
      animatedFontSize.value = EMPTY_WIDGET_FONT_SIZE;
      return;
    }

    if (previousFontSize.current === null) {
      previousFontSize.current = fontSize;
      animatedFontSize.value = fontSize;
      return;
    }

    previousFontSize.current = fontSize;
    animatedFontSize.value = withTiming(fontSize, {
      duration: FONT_SIZE_ANIMATION_MS,
    });
  }, [animatedFontSize, fontSize]);

  const animatedTextStyle = useAnimatedStyle(() => ({
    fontSize: animatedFontSize.value,
    lineHeight: animatedFontSize.value * WIDGET_LINE_HEIGHT_RATIO,
  }));

  const applyBox = useCallback((next: Box) => {
    boxRef.current = next;
    setBox((current) =>
      current.width === next.width && current.height === next.height
        ? current
        : next,
    );
  }, []);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;

      if (boxRef.current.width === 0 || boxRef.current.height === 0) {
        applyBox({ width, height });
        return;
      }

      if (layoutTimer.current) {
        clearTimeout(layoutTimer.current);
      }

      layoutTimer.current = setTimeout(() => {
        layoutTimer.current = null;
        applyBox({ width, height });
      }, LAYOUT_SETTLE_MS);
    },
    [applyBox],
  );

  useEffect(
    () => () => {
      if (layoutTimer.current) {
        clearTimeout(layoutTimer.current);
      }
    },
    [],
  );

  const handleChangeText = useCallback(
    (nextText: string) => {
      setGrowthPending(text === "" || nextText.length < text.length);

      if (nextText === "") {
        setFontSize(null);
      }

      onChangeText(nextText);
    },
    [onChangeText, text],
  );

  const handleSettled = useCallback(
    (size: number) => {
      setGrowthPending(false);
      setFontSize(size);
      onFittedFontSize?.(size);
    },
    [onFittedFontSize],
  );

  const isEmpty = text === "";
  const textFontSize = isEmpty ? EMPTY_WIDGET_FONT_SIZE : fontSize;
  const currentFitSize = textFontSize ?? EMPTY_WIDGET_FONT_SIZE;
  const fitKey = editing
    ? `${box.width}x${box.height}:${text}:${currentFitSize}`
    : `${box.width}x${box.height}:${text}`;

  return (
    <View onLayout={handleLayout} style={styles.container}>
      {!isEmpty && box.width > 0 && box.height > 0 ? (
        <FitMeasurer
          key={fitKey}
          allowGrowth={growthPending}
          currentFontSize={currentFitSize}
          editing={editing}
          height={box.height}
          onSettled={handleSettled}
          text={text}
          width={box.width}
        />
      ) : null}

      {editing ? (
        <AnimatedTextInput
          accessibilityLabel={accessibilityLabel}
          className="outline-none"
          cursorColor={colors.primary}
          multiline
          onChangeText={handleChangeText}
          onFocus={onFocus}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.primary}
          style={[
            styles.input,
            getWidgetTextStyle(currentFitSize, colors.foreground),
            animatedTextStyle,
          ]}
          textAlignVertical="top"
          underlineColorAndroid="transparent"
          value={text}
        />
      ) : isEmpty ? (
        <Text
          style={[
            getWidgetTextStyle(EMPTY_WIDGET_FONT_SIZE, colors.foreground),
            { color: colors.mutedForeground },
          ]}
        >
          {placeholder}
        </Text>
      ) : textFontSize !== null ? (
        <Animated.Text
          selectable={false}
          style={[
            getWidgetTextStyle(textFontSize, colors.foreground),
            animatedTextStyle,
          ]}
        >
          {text}
        </Animated.Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  input: {
    flex: 1,
    width: "100%",
    backgroundColor: "transparent",
  },
});
