"use client";

import { useTheme as useNextTheme } from "next-themes";
import { useCallback, useContext, useMemo } from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/shared/components/ThemeProvider";
import type { TintPreference } from "@/shared/helpers/themeStorage";
import {
  getThemeIdForMode,
  resolveThemeColors,
  type ThemeColors,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";

export type AppTheme = {
  mode: ThemeMode;
  tintId: TintId;
  tints: TintPreference;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  setTint: (tintId: TintId) => void;
};

export default function useTheme(): AppTheme {
  const { theme, setTheme } = useNextTheme();
  const context: ThemeContextValue | null = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  const mode: ThemeMode = theme === "dark" ? "dark" : "light";
  const tintId = context.tints[mode];
  const colors = useMemo(
    () => resolveThemeColors(getThemeIdForMode(mode), tintId),
    [mode, tintId],
  );
  const setTint = useCallback(
    (nextTintId: TintId) => context.setTintForMode(mode, nextTintId),
    [context, mode],
  );

  return {
    mode,
    tintId,
    tints: context.tints,
    colors,
    setMode: setTheme,
    setTint,
  };
}
