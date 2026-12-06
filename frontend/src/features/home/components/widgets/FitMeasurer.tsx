import { useRef, useState } from "react";
import { StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";

import {
  clampFontSize,
  getMeasuredText,
  getWidgetTextStyle,
  initialFitBounds,
  MAX_FIT_ATTEMPTS,
  MAX_WIDGET_FONT_SIZE,
  MIN_WIDGET_FONT_SIZE,
  nextFitCandidate,
  resolveFitSize,
  shrinkFitSize,
  stepFit,
  type FitBounds,
} from "@/features/home/helpers/textFit";
import useTheme from "@/shared/hooks/useTheme";

const FIT_SAFETY_MARGIN = 1;
const WORD_PROBE_WIDTH = 1200;
const GROWTH_FREE_RATIO = 0.85;

export type FitMeasurerProps = {
  text: string;
  width: number;
  height: number;
  editing: boolean;
  currentFontSize: number;
  allowGrowth: boolean;
  onSettled: (fontSize: number) => void;
};

function getLongestWord(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .reduce(
      (longest, word) => (word.length > longest.length ? word : longest),
      "",
    );
}

export default function FitMeasurer({
  text,
  width,
  height,
  editing,
  currentFontSize,
  allowGrowth,
  onSettled,
}: FitMeasurerProps) {
  const { colors } = useTheme();
  const longestWord = getLongestWord(text);
  const measuredText = getMeasuredText(text, editing);
  const [candidate, setCandidate] = useState<number | null>(null);
  const bounds = useRef<FitBounds>(initialFitBounds());
  const attempts = useRef(0);
  const settled = useRef(false);
  const wordWidth = useRef<number | null>(null);
  const measuredHeight = useRef<number | null>(null);

  const getWidthCap = (widthAtMax: number): number =>
    widthAtMax > 0
      ? Math.floor(
          clampFontSize(
            MAX_WIDGET_FONT_SIZE * ((width - FIT_SAFETY_MARGIN) / widthAtMax),
          ) * 2,
        ) / 2
      : MAX_WIDGET_FONT_SIZE;

  const checkEditingFit = () => {
    if (
      settled.current ||
      !editing ||
      wordWidth.current === null ||
      measuredHeight.current === null
    ) {
      return;
    }

    const availableHeight = height - FIT_SAFETY_MARGIN;
    const widthCap = getWidthCap(wordWidth.current);
    const fitsHeight = measuredHeight.current <= availableHeight;
    const fitsWidth = currentFontSize <= widthCap + 0.01;

    if (fitsHeight && fitsWidth) {
      const canGrow =
        allowGrowth &&
        widthCap > currentFontSize + 1 &&
        measuredHeight.current < availableHeight * GROWTH_FREE_RATIO;

      if (canGrow) {
        bounds.current = {
          low: currentFontSize,
          high: widthCap,
          best: currentFontSize,
          done: false,
        };
        attempts.current = 0;

        const nextCandidate = nextFitCandidate(bounds.current);

        if (nextCandidate > currentFontSize + 0.5) {
          setCandidate(nextCandidate);
          return;
        }
      }

      settled.current = true;
      return;
    }

    let target = fitsWidth ? currentFontSize : widthCap;

    if (!fitsHeight) {
      const shrunk = shrinkFitSize(
        currentFontSize,
        measuredHeight.current,
        availableHeight,
      );

      if (shrunk !== null) {
        target = Math.min(target, shrunk);
      }
    }

    target = Math.max(MIN_WIDGET_FONT_SIZE, Math.floor(target * 2) / 2);
    settled.current = true;

    if (target < currentFontSize - 0.5) {
      onSettled(target);
    }
  };

  const handleWordLayout = (event: LayoutChangeEvent) => {
    if (wordWidth.current !== null || settled.current) {
      return;
    }

    wordWidth.current = event.nativeEvent.layout.width;

    if (editing) {
      checkEditingFit();
      return;
    }

    const widthCap = getWidthCap(wordWidth.current);

    bounds.current = {
      low: MIN_WIDGET_FONT_SIZE,
      high: widthCap,
      best: null,
      done: false,
    };
    setCandidate(widthCap);
  };

  const handleEditingHeightLayout = (event: LayoutChangeEvent) => {
    if (measuredHeight.current !== null || settled.current) {
      return;
    }

    measuredHeight.current = event.nativeEvent.layout.height;
    checkEditingFit();
  };

  const handleGrowthHeightLayout = (event: LayoutChangeEvent) => {
    if (candidate === null || settled.current) {
      return;
    }

    attempts.current += 1;

    const measuredHeight = event.nativeEvent.layout.height;
    const fits = measuredHeight <= height - FIT_SAFETY_MARGIN;
    const next = stepFit(bounds.current, candidate, fits);

    bounds.current = next;

    if (next.done || attempts.current >= MAX_FIT_ATTEMPTS) {
      settled.current = true;
      const target = resolveFitSize(next);

      if (target > currentFontSize + 0.5) {
        onSettled(target);
      }

      return;
    }

    setCandidate(nextFitCandidate(next));
  };

  const handleReadingHeightLayout = (event: LayoutChangeEvent) => {
    if (candidate === null || settled.current) {
      return;
    }

    attempts.current += 1;

    const measuredHeight = event.nativeEvent.layout.height;
    const fits = measuredHeight <= height - FIT_SAFETY_MARGIN;
    const next = stepFit(bounds.current, candidate, fits);

    bounds.current = next;

    if (next.done || attempts.current >= MAX_FIT_ATTEMPTS) {
      settled.current = true;
      onSettled(resolveFitSize(next));
      return;
    }

    setCandidate(nextFitCandidate(next));
  };

  const measureSize = editing ? (candidate ?? currentFontSize) : candidate;

  return (
    <>
      <View
        accessibilityElementsHidden
        accessible={false}
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={styles.wordProbe}
      >
        <Text
          accessibilityElementsHidden
          accessible={false}
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          numberOfLines={1}
          onLayout={handleWordLayout}
          style={getWidgetTextStyle(MAX_WIDGET_FONT_SIZE, colors.foreground)}
        >
          {longestWord}
        </Text>
      </View>

      {measureSize !== null ? (
        <Text
          accessibilityElementsHidden
          accessible={false}
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          onLayout={
            editing
              ? candidate === null
                ? handleEditingHeightLayout
                : handleGrowthHeightLayout
              : handleReadingHeightLayout
          }
          style={[
            getWidgetTextStyle(measureSize, colors.foreground),
            styles.measurer,
            { width },
          ]}
        >
          {measuredText}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  wordProbe: {
    position: "absolute",
    top: 0,
    left: 0,
    width: WORD_PROBE_WIDTH,
    alignItems: "flex-start",
    opacity: 0,
    pointerEvents: "none",
  },
  measurer: {
    position: "absolute",
    top: 0,
    left: 0,
    opacity: 0,
    pointerEvents: "none",
  },
});
