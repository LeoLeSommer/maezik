import {
  loadThemePreference,
  saveThemePreference,
  THEME_STORAGE_KEY,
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

describe("theme storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("returns null when no preference was saved", () => {
    installStorage();

    expect(loadThemePreference()).toBeNull();
  });

  it("round-trips a valid preference", () => {
    const store = installStorage();
    const preference = { themeId: "basic-dark", tintId: "ocean" } as const;

    saveThemePreference(preference);

    expect(JSON.parse(store.get(THEME_STORAGE_KEY) ?? "")).toEqual(preference);
    expect(loadThemePreference()).toEqual(preference);
  });

  it("rejects unknown ids and malformed payloads", () => {
    const store = installStorage();

    store.set(
      THEME_STORAGE_KEY,
      JSON.stringify({ themeId: "unknown", tintId: "sage" }),
    );
    expect(loadThemePreference()).toBeNull();

    store.set(
      THEME_STORAGE_KEY,
      JSON.stringify({ themeId: "basic-dark", tintId: "unknown" }),
    );
    expect(loadThemePreference()).toBeNull();

    store.set(THEME_STORAGE_KEY, JSON.stringify(null));
    expect(loadThemePreference()).toBeNull();

    store.set(THEME_STORAGE_KEY, "not json");
    expect(loadThemePreference()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    expect(() =>
      saveThemePreference({ themeId: "basic-light", tintId: "sage" }),
    ).not.toThrow();
    expect(loadThemePreference()).toBeNull();
  });
});
