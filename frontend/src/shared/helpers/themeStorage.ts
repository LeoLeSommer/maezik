import {
  isThemeId,
  isTintId,
  type ThemePreference,
} from "@/shared/helpers/themeTokens";

export const THEME_STORAGE_KEY = "moazik.theme";

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function loadThemePreference(): ThemePreference | null {
  const storage = getLocalStorage();

  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(THEME_STORAGE_KEY);

    if (raw === null) {
      return null;
    }

    const value: unknown = JSON.parse(raw);

    return isThemePreference(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveThemePreference(preference: ThemePreference): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(THEME_STORAGE_KEY, JSON.stringify(preference));
  } catch {
    // Best effort: quota or private-mode failures must not break the UI.
  }
}

function getLocalStorage(): LocalStorageLike | null {
  return (
    (globalThis as { localStorage?: LocalStorageLike }).localStorage ?? null
  );
}

function isThemePreference(value: unknown): value is ThemePreference {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    isThemeId((value as Partial<ThemePreference>).themeId) &&
    isTintId((value as Partial<ThemePreference>).tintId)
  );
}
