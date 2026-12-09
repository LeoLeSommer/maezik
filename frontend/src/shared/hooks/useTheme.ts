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
  tintId: TintId;
  tints: ThemeTintPreference;
  colors: ThemeColors;
  setThemeId: (themeId: ThemeId) => void;
  setTint: (tintId: TintId) => void;
};

export default function useTheme(): AppTheme {
  const context: ThemeContextValue | null = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  const { themeId, tints, setThemeId, setTintForTheme } = context;
  const theme = getTheme(themeId);
  const mode = theme.mode;
  const tintId = tints[themeId];
  const colors = useMemo(
    () => resolveThemeColors(themeId, tintId),
    [themeId, tintId],
  );
  const setTint = useCallback(
    (nextTintId: TintId) => setTintForTheme(themeId, nextTintId),
    [setTintForTheme, themeId],
  );

  return {
    themeId,
    theme,
    mode,
    tintId,
    tints,
    colors,
    setThemeId,
    setTint,
  };
}
