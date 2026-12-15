"use client";

import { createContext, useCallback, useEffect, useMemo } from "react";

import { usePageDocument } from "@/shared/page/PageDocumentProvider";
import useBaseMode from "@/shared/hooks/useBaseMode";
import {
  DEFAULT_THEME_ID,
  DEFAULT_TINTS,
  getTheme,
  resolveThemeMode,
  type ThemeId,
  type ThemeMode,
  type TintableThemeId,
  type TintId,
} from "@/themes/themeTokens";
import type { ThemeTintPreference } from "@/themes/themeTypes";
import { preloadThemeUi } from "@/themes/themeUi";

export type ThemeContextValue = {
  themeId: ThemeId;
  mode: ThemeMode;
  tints: ThemeTintPreference;
  wallpaper: string | null;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setTintForTheme: (themeId: ThemeId, tintId: TintId) => void;
  setWallpaper: (uri: string | null) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export type ThemeProviderProps = {
  children: React.ReactNode;
};

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const { document: pageDocument, update } = usePageDocument();
  const { setPageMode } = useBaseMode();
  const themeId = (pageDocument.theme.themeId || DEFAULT_THEME_ID) as ThemeId;
  const preferredMode = (pageDocument.theme.mode || "light") as ThemeMode;
  const tints = (pageDocument.theme.tints ?? {}) as ThemeTintPreference;
  const wallpaper = pageDocument.theme.wallpaper ?? null;
  const mode = resolveThemeMode(themeId, preferredMode);

  const setThemeId = useCallback(
    (nextThemeId: ThemeId) => {
      const defaultTint = DEFAULT_TINTS[nextThemeId as TintableThemeId];

      update((current) => ({
        ...current,
        theme: {
          ...current.theme,
          themeId: nextThemeId,
          tints:
            defaultTint && !current.theme.tints[nextThemeId]
              ? { ...current.theme.tints, [nextThemeId]: defaultTint }
              : current.theme.tints,
        },
      }));
    },
    [update],
  );

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      update((current) => ({
        ...current,
        theme: { ...current.theme, mode: nextMode },
      }));
    },
    [update],
  );

  const setTintForTheme = useCallback(
    (targetThemeId: ThemeId, tintId: TintId) => {
      update((current) =>
        current.theme.tints[targetThemeId] === tintId
          ? current
          : {
              ...current,
              theme: {
                ...current.theme,
                tints: { ...current.theme.tints, [targetThemeId]: tintId },
              },
            },
      );
    },
    [update],
  );

  const setWallpaper = useCallback(
    (uri: string | null) => {
      update((current) => ({
        ...current,
        theme: { ...current.theme, wallpaper: uri ?? undefined },
      }));
    },
    [update],
  );

  useEffect(() => {
    preloadThemeUi(themeId);
  }, [themeId]);

  useEffect(() => {
    setPageMode(mode);

    return () => setPageMode(null);
  }, [mode, setPageMode]);

  const theme = getTheme(themeId);
  const tintId = theme.tint
    ? ((tints[themeId] ?? theme.tint.defaultTintId) as TintId)
    : undefined;

  const value = useMemo(
    () => ({
      themeId,
      mode,
      tints,
      wallpaper,
      setThemeId,
      setMode,
      setTintForTheme,
      setWallpaper,
    }),
    [
      mode,
      setMode,
      setThemeId,
      setTintForTheme,
      setWallpaper,
      themeId,
      tints,
      wallpaper,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div
        className="page-theme"
        data-mode={mode}
        data-theme={themeId}
        data-tint={tintId}
        style={{ colorScheme: mode }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
