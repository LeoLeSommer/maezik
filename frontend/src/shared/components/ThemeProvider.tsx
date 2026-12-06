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
  loadTintPreference,
  saveTintPreference,
  type TintPreference,
} from "@/shared/helpers/themeStorage";
import {
  DEFAULT_TINTS,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";
import useHydrated from "@/shared/hooks/useHydrated";

export type ThemeContextValue = {
  tints: TintPreference;
  setTintForMode: (mode: ThemeMode, tintId: TintId) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export type ThemeProviderProps = {
  children: React.ReactNode;
};

export default function ThemeProvider({ children }: ThemeProviderProps) {
  const { theme } = useNextTheme();
  const mode: ThemeMode = theme === "dark" ? "dark" : "light";
  const hydrated = useHydrated();
  const [tints, setTints] = useState<TintPreference>(
    () => loadTintPreference() ?? DEFAULT_TINTS,
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.tint = tints[mode];
    }
  }, [mode, tints]);

  useEffect(() => {
    if (hydrated) {
      saveTintPreference(tints);
    }
  }, [hydrated, tints]);

  const setTintForMode = useCallback(
    (targetMode: ThemeMode, tintId: TintId) => {
      setTints((current) =>
        current[targetMode] === tintId
          ? current
          : { ...current, [targetMode]: tintId },
      );
    },
    [],
  );

  const value = useMemo(
    () => ({ tints, setTintForMode }),
    [setTintForMode, tints],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
