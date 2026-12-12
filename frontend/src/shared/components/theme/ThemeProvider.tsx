"use client";

import { useTheme as useNextTheme } from "next-themes";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import useHydrated from "@/shared/hooks/useHydrated";
import {
  loadThemeId,
  loadThemeMode,
  loadTintPreference,
  loadWallpaper,
  saveThemeId,
  saveThemeMode,
  saveTintPreference,
  saveWallpaper,
  type ThemeTintPreference,
} from "@/themes/themeStorage";
import {
  DEFAULT_MODE,
  DEFAULT_THEME_ID,
  DEFAULT_TINTS,
  resolveThemeMode,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/themes/themeTokens";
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
  const { setTheme } = useNextTheme();
  const hydrated = useHydrated();
  const [themeId, setThemeId] = useState<ThemeId>(
    () => loadThemeId() ?? DEFAULT_THEME_ID,
  );
  const [mode, setMode] = useState<ThemeMode>(
    () => loadThemeMode() ?? DEFAULT_MODE,
  );
  const [tints, setTints] = useState<ThemeTintPreference>(
    () => loadTintPreference() ?? DEFAULT_TINTS,
  );
  const [wallpaper, setWallpaper] = useState<string | null>(() =>
    loadWallpaper(),
  );

  useEffect(() => {
    preloadThemeUi(themeId);
  }, [themeId]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      const tintId = tints[themeId];

      root.dataset.theme = themeId;

      if (tintId) {
        root.dataset.tint = tintId;
      } else {
        delete root.dataset.tint;
      }
    }
  }, [themeId, tints]);

  useEffect(() => {
    setTheme(resolveThemeMode(themeId, mode));
  }, [setTheme, themeId, mode]);

  useEffect(() => {
    if (hydrated) {
      saveThemeId(themeId);
      saveThemeMode(mode);
      saveTintPreference(tints);
      saveWallpaper(wallpaper);
    }
  }, [hydrated, themeId, mode, tints, wallpaper]);

  const setTintForTheme = useCallback(
    (targetThemeId: ThemeId, tintId: TintId) => {
      setTints((current) =>
        current[targetThemeId] === tintId
          ? current
          : { ...current, [targetThemeId]: tintId },
      );
    },
    [],
  );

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
    [setTintForTheme, themeId, mode, tints, wallpaper],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
