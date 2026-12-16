"use client";

import { createContext, useCallback, useEffect, useMemo } from "react";

import { usePageDocument } from "@/shared/page/PageDocumentProvider";
import useBaseMode from "@/shared/hooks/useBaseMode";
import {
  DEFAULT_THEME_ID,
  getTheme,
  isTintHue,
  resolveThemeColors,
  resolveThemeMode,
  toCssVariables,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/themes/themeTokens";
import { resolveThemeTint } from "@/themes/tintPreference";
import { preloadThemeUi } from "@/themes/themeUi";

export type ThemeContextValue = {
  themeId: ThemeId;
  mode: ThemeMode;
  tint: TintId | undefined;
  tintHue: number | undefined;
  wallpaper: string | null;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setTint: (tintId: TintId) => void;
  setTintHue: (hue: number) => void;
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
  const tint = pageDocument.theme.tint;
  const tintHue = pageDocument.theme.tintHue;
  const wallpaper = pageDocument.theme.wallpaper ?? null;
  const mode = resolveThemeMode(themeId, preferredMode);

  const setThemeId = useCallback(
    (nextThemeId: ThemeId) => {
      update((current) => ({
        ...current,
        theme: { ...current.theme, themeId: nextThemeId },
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

  const setTint = useCallback(
    (nextTint: TintId) => {
      update((current) => {
        if (
          current.theme.tint === nextTint &&
          current.theme.tintHue === undefined
        ) {
          return current;
        }

        const theme = { ...current.theme, tint: nextTint };
        delete theme.tintHue;

        return { ...current, theme };
      });
    },
    [update],
  );

  const setTintHue = useCallback(
    (nextHue: number) => {
      if (!isTintHue(nextHue)) {
        return;
      }

      update((current) => {
        if (
          current.theme.tintHue === nextHue &&
          current.theme.tint === undefined
        ) {
          return current;
        }

        const theme = { ...current.theme, tintHue: nextHue };
        delete theme.tint;

        return { ...current, theme };
      });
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
  const resolvedTint = resolveThemeTint(theme, tint, tintHue);
  const style = {
    colorScheme: mode,
    ...(resolvedTint.hue === undefined
      ? {}
      : toCssVariables(
          resolveThemeColors(themeId, undefined, mode, resolvedTint.hue),
        )),
  } as React.CSSProperties;

  const value = useMemo(
    () => ({
      themeId,
      mode,
      tint,
      tintHue,
      wallpaper,
      setThemeId,
      setMode,
      setTint,
      setTintHue,
      setWallpaper,
    }),
    [
      mode,
      setMode,
      setThemeId,
      setTint,
      setTintHue,
      setWallpaper,
      themeId,
      tint,
      tintHue,
      wallpaper,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div
        className="page-theme"
        data-mode={mode}
        data-theme={themeId}
        data-tint={resolvedTint.tintId}
        style={style}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
