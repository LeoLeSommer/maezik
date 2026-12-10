import {
  loadThemeId,
  loadTintPreference,
  parseLegacyThemePreference,
  saveThemeId,
  saveTintPreference,
  THEME_ID_STORAGE_KEY,
  TINTS_STORAGE_KEY,
  type ThemeTintPreference,
} from "@/shared/helpers/themeStorage";
import { DEFAULT_TINTS } from "@/shared/helpers/themeTokens";

const PREFERENCE: ThemeTintPreference = {
  "basic-light": "sage",
  "basic-dark": "ocean",
  christmas: "amber",
  space: "plum",
  "pop-punk": "rose",
  hippie: "amber",
};

function installStorage(): Map<string, string> {
  const store = new Map<string, string>();

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
  });

  return store;
}

describe("theme tint storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("returns null when no preference was saved", () => {
    installStorage();

    expect(loadTintPreference()).toBeNull();
  });

  it("round-trips a valid preference", () => {
    const store = installStorage();

    saveTintPreference(PREFERENCE);

    expect(JSON.parse(store.get(TINTS_STORAGE_KEY) ?? "")).toEqual(PREFERENCE);
    expect(loadTintPreference()).toEqual(PREFERENCE);
  });

  it("fills missing themes with their default tint", () => {
    const store = installStorage();

    store.set(TINTS_STORAGE_KEY, JSON.stringify({ "basic-light": "ocean" }));

    expect(loadTintPreference()).toEqual({
      ...DEFAULT_TINTS,
      "basic-light": "ocean",
    });
  });

  it("migrates the legacy per-mode preference", () => {
    const store = installStorage();

    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ light: "plum", dark: "rose" }),
    );

    expect(loadTintPreference()).toEqual({
      ...DEFAULT_TINTS,
      "basic-light": "plum",
      "basic-dark": "rose",
    });
  });

  it("rejects unknown ids and malformed payloads", () => {
    const store = installStorage();

    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ light: "unknown", dark: "sage" }),
    );
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, JSON.stringify({ christmas: "unknown" }));
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, JSON.stringify(null));
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, "not json");
    expect(loadTintPreference()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() => saveTintPreference(PREFERENCE)).not.toThrow();
    expect(loadTintPreference()).toBeNull();
  });
});

describe("theme id storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("round-trips a valid theme id", () => {
    const store = installStorage();

    saveThemeId("space");

    expect(store.get(THEME_ID_STORAGE_KEY)).toBe("space");
    expect(loadThemeId()).toBe("space");
  });

  it("rejects unknown and missing theme ids", () => {
    const store = installStorage();

    expect(loadThemeId()).toBeNull();

    store.set(THEME_ID_STORAGE_KEY, "unknown");
    expect(loadThemeId()).toBeNull();

    store.set(THEME_ID_STORAGE_KEY, JSON.stringify({ themeId: "space" }));
    expect(loadThemeId()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() => saveThemeId("christmas")).not.toThrow();
    expect(loadThemeId()).toBeNull();
  });
});

describe("legacy theme preference migration", () => {
  it("maps the old theme and tint ids", () => {
    expect(
      parseLegacyThemePreference(
        JSON.stringify({ themeId: "basic-dark", tintId: "plum" }),
      ),
    ).toEqual({
      mode: "dark",
      tints: { light: "plum", dark: "plum" },
    });
  });

  it("falls back to the mode default tint when missing", () => {
    expect(
      parseLegacyThemePreference(JSON.stringify({ themeId: "basic-light" })),
    ).toEqual({
      mode: "light",
      tints: { light: "sage", dark: "sage" },
    });
  });

  it("ignores already-migrated and malformed values", () => {
    expect(parseLegacyThemePreference(null)).toBeNull();
    expect(parseLegacyThemePreference("light")).toBeNull();
    expect(parseLegacyThemePreference("dark")).toBeNull();
    expect(parseLegacyThemePreference("not json")).toBeNull();
    expect(
      parseLegacyThemePreference(JSON.stringify({ themeId: "x" })),
    ).toBeNull();
  });
});
