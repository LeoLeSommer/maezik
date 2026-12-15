export const BASE_MODE_STORAGE_KEY = "maezik:base-mode";

export type BaseModePreference = "auto" | "light" | "dark";
export type BaseMode = "light" | "dark";

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function isBaseModePreference(
  value: unknown,
): value is BaseModePreference {
  return value === "auto" || value === "light" || value === "dark";
}

export function resolveBaseMode(
  preference: BaseModePreference,
  prefersDark: boolean,
): BaseMode {
  if (preference === "auto") {
    return prefersDark ? "dark" : "light";
  }

  return preference;
}

export function resolveUiMode(
  baseMode: BaseMode,
  pageMode: BaseMode | null,
): BaseMode {
  return pageMode ?? baseMode;
}

export function loadBaseMode(): BaseModePreference {
  const storage = getLocalStorage();

  if (!storage) {
    return "auto";
  }

  try {
    const stored = storage.getItem(BASE_MODE_STORAGE_KEY);

    return isBaseModePreference(stored) ? stored : "auto";
  } catch {
    return "auto";
  }
}

export function saveBaseMode(preference: BaseModePreference): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(BASE_MODE_STORAGE_KEY, preference);
  } catch {
    // Best effort: quota or private-mode failures must not break the UI.
  }
}

export function applyBaseMode(
  mode: BaseMode,
  root: Element | null = typeof document === "undefined"
    ? null
    : document.documentElement,
): void {
  if (!root) {
    return;
  }

  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode !== "dark");

  const styled = root as Element & { style?: CSSStyleDeclaration };

  if (styled.style) {
    styled.style.colorScheme = mode;
  }
}

function getLocalStorage(): LocalStorageLike | null {
  return (
    (globalThis as { localStorage?: LocalStorageLike }).localStorage ?? null
  );
}
