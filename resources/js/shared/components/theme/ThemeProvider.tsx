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
import type {
  ThemeTintHuePreference,
  ThemeTintPreference,
} from "@/themes/themeTypes";
import {
  applyDefaultTint,
  applyTintHue,
  applyTintPreset,
} from "@/themes/tintPreference";
import { preloadThemeUi } from "@/themes/themeUi";

export type ThemeContextValue = {
  themeId: ThemeId;
  mode: ThemeMode;
  tints: ThemeTintPreference;
  tintHues: ThemeTintHuePreference;
  wallpaper: string | null;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  setTintForTheme: (themeId: ThemeId, tintId: TintId) => void;
  setTintHueForTheme: (themeId: ThemeId, hue: number) => void;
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
  const tintHues = (pageDocument.theme.tintHues ??
    {}) as ThemeTintHuePreference;
  const wallpaper = pageDocument.theme.wallpaper ?? null;
  const mode = resolveThemeMode(themeId, preferredMode);

  const setThemeId = useCallback(
    (nextThemeId: ThemeId) => {
      update((current) => {
        const settings = applyDefaultTint(
          {
            tints: current.theme.tints,
            tintHues: current.theme.tintHues ?? {},
          },
          nextThemeId,
        );

        return {
          ...current,
          theme: {
            ...current.theme,
            ...settings,
            themeId: nextThemeId,
          },
        };
      });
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
      update((current) => {
        const currentHues = current.theme.tintHues ?? {};

        if (
          current.theme.tints[targetThemeId] === tintId &&
          currentHues[targetThemeId] === undefined
        ) {
          return current;
        }

        return {
          ...current,
          theme: {
            ...current.theme,
            ...applyTintPreset(
              { tints: current.theme.tints, tintHues: currentHues },
              targetThemeId,
              tintId,
            ),
          },
        };
      });
    },
    [update],
  );

  const setTintHueForTheme = useCallback(
    (targetThemeId: ThemeId, hue: number) => {
      update((current) => {
        if (!getTheme(targetThemeId).tint || !isTintHue(hue)) {
          return current;
        }

        const currentHues = current.theme.tintHues ?? {};

        if (
          currentHues[targetThemeId] === hue &&
          current.theme.tints[targetThemeId] === undefined
        ) {
          return current;
        }

        return {
          ...current,
          theme: {
            ...current.theme,
            ...applyTintHue(
              { tints: current.theme.tints, tintHues: currentHues },
              targetThemeId,
              hue,
            ),
          },
        };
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
  const customHue =
    theme.tint && isTintHue(tintHues[themeId]) ? tintHues[themeId] : undefined;
  const tintId =
    theme.tint && customHue === undefined
      ? ((tints[themeId] ?? theme.tint.defaultTintId) as TintId)
      : undefined;
  const style = {
    colorScheme: mode,
    ...(customHue === undefined
      ? {}
      : toCssVariables(
          resolveThemeColors(themeId, undefined, mode, customHue),
        )),
  } as React.CSSProperties;

  const value = useMemo(
    () => ({
      themeId,
      mode,
      tints,
      tintHues,
      wallpaper,
      setThemeId,
      setMode,
      setTintForTheme,
      setTintHueForTheme,
      setWallpaper,
    }),
    [
      mode,
      setMode,
      setThemeId,
      setTintForTheme,
      setTintHueForTheme,
      setWallpaper,
      themeId,
      tintHues,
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
        style={style}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
