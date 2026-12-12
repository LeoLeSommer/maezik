"use client";

import { useCallback, useContext, useMemo } from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/shared/components/ThemeProvider";
import type { ThemeTintPreference } from "@/shared/helpers/themeStorage";
import {
  getTheme,
  resolveThemeColors,
  resolveThemeMode,
  type ThemeColors,
  type ThemeEntry,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";

export type AppTheme = {
  themeId: ThemeId;
  theme: ThemeEntry;
  mode: ThemeMode;
  preferredMode: ThemeMode;
  tintId: TintId | undefined;
  tints: ThemeTintPreference;
  colors: ThemeColors;
  wallpaper: string | null;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setTint: (tintId: TintId) => void;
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
    wallpaper,
    setThemeId,
    setMode,
    setTintForTheme,
    setWallpaper,
  } = context;
  const theme = getTheme(themeId);
  const mode = resolveThemeMode(themeId, preferredMode);
  const tintId = tints[themeId];
  const colors = useMemo(
    () => resolveThemeColors(themeId, tintId, mode),
    [themeId, tintId, mode],
  );
  const setTint = useCallback(
    (nextTintId: TintId) => setTintForTheme(themeId, nextTintId),
    [setTintForTheme, themeId],
  );

  return {
    themeId,
    theme,
    mode,
    preferredMode,
    tintId,
    tints,
    colors,
    wallpaper,
    setThemeId,
    setMode,
    setTint,
    setWallpaper,
  };
}
