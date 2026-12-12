import {
  loadThemeId,
  loadThemeMode,
  loadTintPreference,
  loadWallpaper,
  saveThemeId,
  saveThemeMode,
  saveTintPreference,
  saveWallpaper,
  THEME_ID_STORAGE_KEY,
  THEME_MODE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  TINTS_STORAGE_KEY,
  WALLPAPER_STORAGE_KEY,
  type ThemeTintPreference,
} from "@/shared/helpers/themeStorage";
import { DEFAULT_TINTS } from "@/shared/helpers/themeTokens";

const PREFERENCE: ThemeTintPreference = {
  basic: "sage",
  dots: "ocean",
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
      removeItem: (key: string) => {
        store.delete(key);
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
    expect(loadTintPreference()).toEqual({ ...DEFAULT_TINTS, ...PREFERENCE });
  });

  it("fills missing themes with their default tint", () => {
    const store = installStorage();

    store.set(TINTS_STORAGE_KEY, JSON.stringify({ basic: "ocean" }));

    expect(loadTintPreference()).toEqual({
      ...DEFAULT_TINTS,
      basic: "ocean",
    });
  });

  it("migrates the legacy per-theme ids", () => {
    const store = installStorage();

    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ "basic-light": "plum", "basic-dark": "rose" }),
    );

    expect(loadTintPreference()).toEqual({
      ...DEFAULT_TINTS,
      basic: "plum",
    });
  });

  it("migrates the legacy ids of the preferred mode", () => {
    const store = installStorage();

    store.set(THEME_MODE_STORAGE_KEY, "dark");
    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ "basic-light": "plum", "basic-dark": "rose" }),
    );

    expect(loadTintPreference()).toEqual({
      ...DEFAULT_TINTS,
      basic: "rose",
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
      basic: "plum",
    });
  });

  it("rejects unknown ids and malformed payloads", () => {
    const store = installStorage();

    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ light: "unknown", dark: "sage" }),
    );
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, JSON.stringify({ "pop-punk": "unknown" }));
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, JSON.stringify({ hippie: "amber" }));
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, JSON.stringify(null));
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, "not json");
    expect(loadTintPreference()).toBeNull();
  });

  it("ignores tint entries for themes without the parameter", () => {
    const store = installStorage();

    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ "basic-light": "plum", "pop-punk": "rose" }),
    );

    expect(loadTintPreference()).toEqual({
      ...DEFAULT_TINTS,
      basic: "plum",
    });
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

    saveThemeId("hippie");

    expect(store.get(THEME_ID_STORAGE_KEY)).toBe("hippie");
    expect(loadThemeId()).toBe("hippie");
  });

  it("maps the legacy basic ids to the basic theme", () => {
    const store = installStorage();

    store.set(THEME_ID_STORAGE_KEY, "basic-light");
    expect(loadThemeId()).toBe("basic");

    store.set(THEME_ID_STORAGE_KEY, "basic-dark");
    expect(loadThemeId()).toBe("basic");
  });

  it("rejects unknown and missing theme ids", () => {
    const store = installStorage();

    expect(loadThemeId()).toBeNull();

    store.set(THEME_ID_STORAGE_KEY, "unknown");
    expect(loadThemeId()).toBeNull();

    store.set(THEME_ID_STORAGE_KEY, JSON.stringify({ themeId: "hippie" }));
    expect(loadThemeId()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() => saveThemeId("hippie")).not.toThrow();
    expect(loadThemeId()).toBeNull();
  });
});

describe("theme mode storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("round-trips a valid mode", () => {
    const store = installStorage();

    saveThemeMode("dark");

    expect(store.get(THEME_MODE_STORAGE_KEY)).toBe("dark");
    expect(loadThemeMode()).toBe("dark");
  });

  it("falls back to the legacy theme id", () => {
    const store = installStorage();

    store.set(THEME_ID_STORAGE_KEY, "basic-dark");
    expect(loadThemeMode()).toBe("dark");

    store.set(THEME_ID_STORAGE_KEY, "basic-light");
    expect(loadThemeMode()).toBe("light");
  });

  it("falls back to the legacy theme blob", () => {
    const store = installStorage();

    store.set(THEME_STORAGE_KEY, JSON.stringify({ themeId: "basic-dark" }));
    expect(loadThemeMode()).toBe("dark");
  });

  it("ignores the effective mode written by next-themes", () => {
    const store = installStorage();

    store.set(THEME_STORAGE_KEY, "dark");

    expect(loadThemeMode()).toBeNull();
  });

  it("rejects unknown modes", () => {
    const store = installStorage();

    store.set(THEME_MODE_STORAGE_KEY, "sepia");

    expect(loadThemeMode()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() => saveThemeMode("dark")).not.toThrow();
    expect(loadThemeMode()).toBeNull();
  });
});

describe("wallpaper storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("returns null when no wallpaper was saved", () => {
    installStorage();

    expect(loadWallpaper()).toBeNull();
  });

  it("round-trips a media reference", () => {
    const store = installStorage();

    saveWallpaper("idb:wallpaper");

    expect(store.get(WALLPAPER_STORAGE_KEY)).toBe("idb:wallpaper");
    expect(loadWallpaper()).toBe("idb:wallpaper");
  });

  it("keeps the data url fallback of the media store", () => {
    installStorage();

    saveWallpaper("data:image/png;base64,AAAA");

    expect(loadWallpaper()).toBe("data:image/png;base64,AAAA");
  });

  it("removes the reference when the wallpaper is cleared", () => {
    const store = installStorage();

    saveWallpaper("idb:wallpaper");
    saveWallpaper(null);

    expect(store.has(WALLPAPER_STORAGE_KEY)).toBe(false);
    expect(loadWallpaper()).toBeNull();
  });

  it("rejects values that are not media references", () => {
    const store = installStorage();

    store.set(WALLPAPER_STORAGE_KEY, "https://example.com/wallpaper.png");
    expect(loadWallpaper()).toBeNull();

    store.set(WALLPAPER_STORAGE_KEY, "");
    expect(loadWallpaper()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() => saveWallpaper("idb:wallpaper")).not.toThrow();
    expect(() => saveWallpaper(null)).not.toThrow();
    expect(loadWallpaper()).toBeNull();
  });
});
