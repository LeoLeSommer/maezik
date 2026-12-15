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
  saveBaseMode,
  type BaseMode,
  type BaseModePreference,
} from "@/shared/helpers/baseMode";

export type BaseModeContextValue = {
  preference: BaseModePreference;
  mode: BaseMode;
  setPreference: (preference: BaseModePreference) => void;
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

  const mode = resolveBaseMode(preference, prefersDark);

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

  const value = useMemo(
    () => ({ preference, mode, setPreference }),
    [mode, preference, setPreference],
  );

  return (
    <BaseModeContext.Provider value={value}>
      {children}
    </BaseModeContext.Provider>
  );
}
