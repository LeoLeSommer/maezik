"use client";

import { useTheme as useNextTheme } from "next-themes";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  loadThemeId,
  loadTintPreference,
  saveThemeId,
  saveTintPreference,
  type ThemeTintPreference,
} from "@/shared/helpers/themeStorage";
import {
  DEFAULT_THEME_ID,
  DEFAULT_TINTS,
  getTheme,
  type ThemeId,
  type TintId,
} from "@/shared/helpers/themeTokens";
import useHydrated from "@/shared/hooks/useHydrated";

export type ThemeContextValue = {
  themeId: ThemeId;
  tints: ThemeTintPreference;
  setThemeId: (themeId: ThemeId) => void;
  setTintForTheme: (themeId: ThemeId, tintId: TintId) => void;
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
  const [tints, setTints] = useState<ThemeTintPreference>(
    () => loadTintPreference() ?? DEFAULT_TINTS,
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = themeId;
      document.documentElement.dataset.tint = tints[themeId];
    }
  }, [themeId, tints]);

  useEffect(() => {
    setTheme(getTheme(themeId).mode);
  }, [setTheme, themeId]);

  useEffect(() => {
    if (hydrated) {
      saveThemeId(themeId);
      saveTintPreference(tints);
    }
  }, [hydrated, themeId, tints]);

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
    () => ({ themeId, tints, setThemeId, setTintForTheme }),
    [setTintForTheme, themeId, tints],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
