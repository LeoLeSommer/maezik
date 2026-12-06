import {
  DEFAULT_TINTS,
  isTintId,
  type ThemeMode,
  type TintId,
} from "@/shared/helpers/themeTokens";

export const THEME_STORAGE_KEY = "moazik.theme";
export const TINTS_STORAGE_KEY = "moazik.tints";

export type TintPreference = Record<ThemeMode, TintId>;

export type LegacyThemePreference = {
  mode: ThemeMode;
  tints: TintPreference;
};

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function loadTintPreference(): TintPreference | null {
  const value = readJson(TINTS_STORAGE_KEY);

  if (!isRecord(value)) {
    return null;
  }

  if (!isTintId(value.light) || !isTintId(value.dark)) {
    return null;
  }

  return { light: value.light, dark: value.dark };
}

export function saveTintPreference(preference: TintPreference): void {
  writeJson(TINTS_STORAGE_KEY, preference);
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

  const tintId = isTintId(value.tintId) ? value.tintId : DEFAULT_TINTS[mode];

  return {
    mode,
    tints: { light: tintId, dark: tintId },
  };
}

function getLocalStorage(): LocalStorageLike | null {
  return (
    (globalThis as { localStorage?: LocalStorageLike }).localStorage ?? null
  );
}

function readJson(key: string): unknown {
  const storage = getLocalStorage();

  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(key);

    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Best effort: quota or private-mode failures must not break the UI.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
