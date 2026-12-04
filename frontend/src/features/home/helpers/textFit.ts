import type { TextStyle } from "react-native";

import { Palette } from "@/constants/theme";

export const MAX_WIDGET_FONT_SIZE = 48;
export const MIN_WIDGET_FONT_SIZE = 10;
export const EMPTY_WIDGET_FONT_SIZE = 16;
export const WIDGET_LINE_HEIGHT_RATIO = 1.2;
export const FIT_TOLERANCE = 0.5;
export const MAX_FIT_ATTEMPTS = 7;

export type FitBounds = {
  low: number;
  high: number;
  best: number | null;
  done: boolean;
};

export function clampFontSize(fontSize: number): number {
  return Math.min(
    MAX_WIDGET_FONT_SIZE,
    Math.max(MIN_WIDGET_FONT_SIZE, fontSize),
  );
}

export function initialFitBounds(): FitBounds {
  return {
    low: MIN_WIDGET_FONT_SIZE,
    high: MAX_WIDGET_FONT_SIZE,
    best: null,
    done: false,
  };
}

export function nextFitCandidate(bounds: FitBounds): number {
  return (bounds.low + bounds.high) / 2;
}

export function stepFit(
  bounds: FitBounds,
  candidate: number,
  fits: boolean,
): FitBounds {
  const best = fits ? Math.max(bounds.best ?? 0, candidate) : bounds.best;
  const low = fits ? candidate : bounds.low;
  const high = fits ? bounds.high : candidate;

  return {
    low,
    high,
    best,
    done: high - low < FIT_TOLERANCE,
  };
}

export function resolveFitSize(bounds: FitBounds): number {
  return bounds.best ?? MIN_WIDGET_FONT_SIZE;
}

export function shrinkFitSize(
  currentFontSize: number,
  measuredHeight: number,
  availableHeight: number,
): number | null {
  if (currentFontSize <= 0 || measuredHeight <= 0 || availableHeight <= 0) {
    return null;
  }

  if (measuredHeight <= availableHeight) {
    return null;
  }

  const scaled = clampFontSize(
    currentFontSize * (availableHeight / measuredHeight) * 0.98,
  );

  if (Math.abs(scaled - currentFontSize) < 0.5) {
    return null;
  }

  return Math.floor(scaled * 2) / 2;
}

export function getMeasuredText(text: string, editing: boolean): string {
  if (editing && text.endsWith("\n")) {
    return `${text}\u200B`;
  }

  return text;
}

export function getWidgetTextStyle(fontSize: number): TextStyle {
  return {
    fontSize,
    lineHeight: fontSize * WIDGET_LINE_HEIGHT_RATIO,
    fontWeight: "600",
    color: Palette.foreground,
    padding: 0,
    margin: 0,
    includeFontPadding: false,
  };
}
