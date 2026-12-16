"use client";

import { useContext, useMemo } from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/shared/components/theme/ThemeProvider";
import {
  getTheme,
  resolveThemeColors,
  resolveThemeMode,
  type ThemeColors,
  type ThemeEntry,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/themes/themeTokens";
import { resolveThemeTint } from "@/themes/tintPreference";

export type AppTheme = {
  themeId: ThemeId;
  theme: ThemeEntry;
  mode: ThemeMode;
  preferredMode: ThemeMode;
  tintId: TintId | undefined;
  tint: TintId | undefined;
  hue: number | undefined;
  tintHue: number | undefined;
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
    tint,
    tintHue,
    wallpaper,
    setThemeId,
    setMode,
    setTint,
    setTintHue,
    setWallpaper,
  } = context;
  const theme = getTheme(themeId);
  const mode = resolveThemeMode(themeId, preferredMode);
  const resolvedTint = resolveThemeTint(theme, tint, tintHue);
  const { tintId, hue } = resolvedTint;
  const colors = useMemo(
    () => resolveThemeColors(themeId, tintId, mode, hue),
    [themeId, tintId, mode, hue],
  );

  return {
    themeId,
    theme,
    mode,
    preferredMode,
    tintId,
    tint,
    hue,
    tintHue,
    colors,
    wallpaper,
    setThemeId,
    setMode,
    setTint,
    setTintHue,
    setWallpaper,
  };
}
