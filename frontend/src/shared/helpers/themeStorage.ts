import {
  DEFAULT_TINTS,
  isThemeId,
  isTintId,
  THEMES,
  type ThemeId,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";

export const THEME_STORAGE_KEY = "moazik.theme";
export const THEME_ID_STORAGE_KEY = "moazik.theme-id";
export const TINTS_STORAGE_KEY = "moazik.tints";

export type ThemeTintPreference = Record<ThemeId, TintId>;

export type LegacyThemePreference = {
  mode: ThemeMode;
  tints: Record<ThemeMode, TintId>;
};

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function loadTintPreference(): ThemeTintPreference | null {
  const value = readJson(TINTS_STORAGE_KEY);

  if (!isRecord(value)) {
    return null;
  }

  const preference: ThemeTintPreference = { ...DEFAULT_TINTS };
  let hasThemeTint = false;

  for (const theme of THEMES) {
    const tintId = value[theme.id];

    if (isTintId(tintId)) {
      preference[theme.id] = tintId;
      hasThemeTint = true;
    }
  }

  if (hasThemeTint) {
    return preference;
  }

  if (isTintId(value.light) && isTintId(value.dark)) {
    return {
      ...DEFAULT_TINTS,
      "basic-light": value.light,
      "basic-dark": value.dark,
    };
  }

  return null;
}

export function saveTintPreference(preference: ThemeTintPreference): void {
  writeJson(TINTS_STORAGE_KEY, preference);
}

export function loadThemeId(): ThemeId | null {
  const raw = readRaw(THEME_ID_STORAGE_KEY);

  return isThemeId(raw) ? raw : null;
}

export function saveThemeId(themeId: ThemeId): void {
  writeRaw(THEME_ID_STORAGE_KEY, themeId);
}

export function parseLegacyThemePreference(
  raw: string | null,
): LegacyThemePreference | null {
  if (raw === null) {
    return null;
  }

  const trimmed = raw.trim();

  if (trimmed === "" || trimmed === "light" || trimmed === "dark") {
    return null;
  }

  let value: unknown;

  try {
    value = JSON.parse(trimmed);
  } catch {
    return null;
  }

  if (!isRecord(value)) {
    return null;
  }

  const themeId = value.themeId;
  const mode: ThemeMode | null =
    themeId === "basic-dark"
      ? "dark"
      : themeId === "basic-light"
        ? "light"
        : null;

  if (mode === null) {
    return null;
  }

  const fallbackTintId = DEFAULT_TINTS[getThemeIdForMode(mode)];
  const tintId = isTintId(value.tintId) ? value.tintId : fallbackTintId;

  return {
    mode,
    tints: { light: tintId, dark: tintId },
  };
}

function getThemeIdForMode(mode: ThemeMode): ThemeId {
  return mode === "dark" ? "basic-dark" : "basic-light";
}

function getLocalStorage(): LocalStorageLike | null {
  return (
    (globalThis as { localStorage?: LocalStorageLike }).localStorage ?? null
  );
}

function readRaw(key: string): string | null {
  const storage = getLocalStorage();

  if (!storage) {
    return null;
  }

  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(key, value);
  } catch {
    // Best effort: quota or private-mode failures must not break the UI.
  }
}

function readJson(key: string): unknown {
  const raw = readRaw(key);

  if (raw === null) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  writeRaw(key, JSON.stringify(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
