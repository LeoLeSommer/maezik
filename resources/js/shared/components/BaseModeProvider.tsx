"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  applyBaseMode,
  loadBaseMode,
  resolveBaseMode,
  resolveUiMode,
  saveBaseMode,
  type BaseMode,
  type BaseModePreference,
} from "@/shared/helpers/baseMode";

export type BaseModeContextValue = {
  preference: BaseModePreference;
  mode: BaseMode;
  pageMode: BaseMode | null;
  setPreference: (preference: BaseModePreference) => void;
  setPageMode: (mode: BaseMode | null) => void;
};

export const BaseModeContext = createContext<BaseModeContextValue | null>(null);

export type BaseModeProviderProps = {
  children: React.ReactNode;
};

const DARK_QUERY = "(prefers-color-scheme: dark)";

function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_QUERY).matches
  );
}

export default function BaseModeProvider({ children }: BaseModeProviderProps) {
  const [preference, setPreferenceState] = useState<BaseModePreference>("auto");
  const [prefersDark, setPrefersDark] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pageMode, setPageModeState] = useState<BaseMode | null>(null);

  useEffect(() => {
    setPreferenceState(loadBaseMode());
    setPrefersDark(systemPrefersDark());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersDark(event.matches);
    };

    setPrefersDark(query.matches);
    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
  }, []);

  const mode = resolveUiMode(
    resolveBaseMode(preference, prefersDark),
    pageMode,
  );

  useEffect(() => {
    if (loaded) {
      applyBaseMode(mode);
    }
  }, [loaded, mode]);

  const setPreference = useCallback((next: BaseModePreference) => {
    setPreferenceState(next);
    saveBaseMode(next);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveBaseMode(preference);
    }
  }, [loaded, preference]);

  const setPageMode = useCallback((next: BaseMode | null) => {
    setPageModeState(next);
  }, []);

  const value = useMemo(
    () => ({
      preference,
      mode,
      pageMode,
      setPreference,
      setPageMode,
    }),
    [mode, pageMode, preference, setPageMode, setPreference],
  );

  return (
    <BaseModeContext.Provider value={value}>
      {children}
    </BaseModeContext.Provider>
  );
}
