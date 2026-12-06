import {
  loadTintPreference,
  parseLegacyThemePreference,
  saveTintPreference,
  TINTS_STORAGE_KEY,
} from "@/shared/helpers/themeStorage";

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

describe("tint storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("returns null when no preference was saved", () => {
    installStorage();

    expect(loadTintPreference()).toBeNull();
  });

  it("round-trips a valid preference", () => {
    const store = installStorage();
    const preference = { light: "sage", dark: "ocean" } as const;

    saveTintPreference(preference);

    expect(JSON.parse(store.get(TINTS_STORAGE_KEY) ?? "")).toEqual(preference);
    expect(loadTintPreference()).toEqual(preference);
  });

  it("rejects unknown ids and malformed payloads", () => {
    const store = installStorage();

    store.set(
      TINTS_STORAGE_KEY,
      JSON.stringify({ light: "unknown", dark: "sage" }),
    );
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, JSON.stringify(null));
    expect(loadTintPreference()).toBeNull();

    store.set(TINTS_STORAGE_KEY, "not json");
    expect(loadTintPreference()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() =>
      saveTintPreference({ light: "sage", dark: "ocean" }),
    ).not.toThrow();
    expect(loadTintPreference()).toBeNull();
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
