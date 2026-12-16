"use client";

import { useCallback, useContext, useMemo } from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/shared/components/theme/ThemeProvider";
import type {
  ThemeTintHuePreference,
  ThemeTintPreference,
} from "@/themes/themeTypes";
import {
  getTheme,
  isTintHue,
  resolveThemeColors,
  resolveThemeMode,
  type ThemeColors,
  type ThemeEntry,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/themes/themeTokens";

export type AppTheme = {
  themeId: ThemeId;
  theme: ThemeEntry;
  mode: ThemeMode;
  preferredMode: ThemeMode;
  tintId: TintId | undefined;
  tints: ThemeTintPreference;
  hue: number | undefined;
  tintHues: ThemeTintHuePreference;
  colors: ThemeColors;
  wallpaper: string | null;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setTint: (tintId: TintId) => void;
  setTintHue: (hue: number) => void;
  setWallpaper: (uri: string | null) => void;
};

export default function useTheme(): AppTheme {
  const context: ThemeContextValue | null = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  const {
    themeId,
    mode: preferredMode,
    tints,
    tintHues,
    wallpaper,
    setThemeId,
    setMode,
    setTintForTheme,
    setTintHueForTheme,
    setWallpaper,
  } = context;
  const theme = getTheme(themeId);
  const mode = resolveThemeMode(themeId, preferredMode);
  const tintId = tints[themeId];
  const storedHue = tintHues[themeId];
  const hue = theme.tint && isTintHue(storedHue) ? storedHue : undefined;
  const colors = useMemo(
    () => resolveThemeColors(themeId, tintId, mode, hue),
    [themeId, tintId, mode, hue],
  );
  const setTint = useCallback(
    (nextTintId: TintId) => setTintForTheme(themeId, nextTintId),
    [setTintForTheme, themeId],
  );
  const setTintHue = useCallback(
    (nextHue: number) => setTintHueForTheme(themeId, nextHue),
    [setTintHueForTheme, themeId],
  );

  return {
    themeId,
    theme,
    mode,
    preferredMode,
    tintId,
    tints,
    hue,
    tintHues,
    colors,
    wallpaper,
    setThemeId,
    setMode,
    setTint,
    setTintHue,
    setWallpaper,
  };
}
