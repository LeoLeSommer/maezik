import { isMediaRef } from "@/lib/storage/mediaStore";
import {
  DEFAULT_MODE,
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
export const THEME_MODE_STORAGE_KEY = "moazik.theme-mode";
export const TINTS_STORAGE_KEY = "moazik.tints";
export const WALLPAPER_STORAGE_KEY = "moazik.wallpaper";

export type ThemeTintPreference = Partial<Record<ThemeId, TintId>>;

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

export function loadTintPreference(): ThemeTintPreference | null {
  const value = readJson(TINTS_STORAGE_KEY);

  if (!isRecord(value)) {
    return null;
  }

  const preference: ThemeTintPreference = { ...DEFAULT_TINTS };
  let hasThemeTint = false;

  for (const theme of THEMES) {
    if (theme.tint === null) {
      continue;
    }

    const tintId = value[theme.id];

    if (isTintId(tintId)) {
      preference[theme.id] = tintId;
      hasThemeTint = true;
    }
  }

  if (!hasThemeTint) {
    const legacyTintId = readLegacyBasicTint(value);

    if (legacyTintId !== null) {
      preference.basic = legacyTintId;
      hasThemeTint = true;
    }
  }

  return hasThemeTint ? preference : null;
}

export function saveTintPreference(preference: ThemeTintPreference): void {
  writeJson(TINTS_STORAGE_KEY, preference);
}

export function loadThemeId(): ThemeId | null {
  const raw = readRaw(THEME_ID_STORAGE_KEY);

  if (isThemeId(raw)) {
    return raw;
  }

  return raw === "basic-light" || raw === "basic-dark" ? "basic" : null;
}

export function saveThemeId(themeId: ThemeId): void {
  writeRaw(THEME_ID_STORAGE_KEY, themeId);
}

export function loadThemeMode(): ThemeMode | null {
  const raw = readRaw(THEME_MODE_STORAGE_KEY);

  if (isThemeMode(raw)) {
    return raw;
  }

  const storedThemeId = readRaw(THEME_ID_STORAGE_KEY);

  if (storedThemeId === "basic-dark" || storedThemeId === "basic-light") {
    return storedThemeId === "basic-dark" ? "dark" : "light";
  }

  const legacyTheme = readJson(THEME_STORAGE_KEY);

  if (isRecord(legacyTheme)) {
    if (legacyTheme.themeId === "basic-dark") {
      return "dark";
    }

    if (legacyTheme.themeId === "basic-light") {
      return "light";
    }
  }

  return null;
}

export function saveThemeMode(mode: ThemeMode): void {
  writeRaw(THEME_MODE_STORAGE_KEY, mode);
}

export function loadWallpaper(): string | null {
  const raw = readRaw(WALLPAPER_STORAGE_KEY);

  return isWallpaperRef(raw) ? raw : null;
}

export function saveWallpaper(uri: string | null): void {
  if (uri === null) {
    removeRaw(WALLPAPER_STORAGE_KEY);
    return;
  }

  writeRaw(WALLPAPER_STORAGE_KEY, uri);
}

function readLegacyBasicTint(value: Record<string, unknown>): TintId | null {
  const mode = loadThemeMode() ?? DEFAULT_MODE;
  const preferredKey = mode === "dark" ? "basic-dark" : "basic-light";
  const preferredTintId = value[preferredKey];

  if (isTintId(preferredTintId)) {
    return preferredTintId;
  }

  const otherKey = mode === "dark" ? "basic-light" : "basic-dark";
  const otherTintId = value[otherKey];

  if (isTintId(otherTintId)) {
    return otherTintId;
  }

  const lightTintId = value.light;
  const darkTintId = value.dark;

  if (isTintId(lightTintId) && isTintId(darkTintId)) {
    return mode === "dark" ? darkTintId : lightTintId;
  }

  return null;
}

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark";
}

function isWallpaperRef(value: string | null): value is string {
  return (
    value !== null && (isMediaRef(value) || value.startsWith("data:image/"))
  );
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

function removeRaw(key: string): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.removeItem(key);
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
