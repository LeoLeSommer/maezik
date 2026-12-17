import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  applyBaseMode,
  BASE_MODE_STORAGE_KEY,
  loadBaseMode,
  resolveBaseMode,
  resolveUiMode,
  saveBaseMode,
} from "@/shared/helpers/baseMode";

type StorageState = Record<string, string>;

function createStorage(state: StorageState) {
  return {
    getItem: (key: string) => (key in state ? state[key] : null),
    setItem: (key: string, value: string) => {
      state[key] = value;
    },
  };
}

describe("base mode helper", () => {
  afterEach(() => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });

  it("uses the system preference when the stored mode is auto", () => {
    expect(resolveBaseMode("auto", true)).toBe("dark");
    expect(resolveBaseMode("auto", false)).toBe("light");
  });

  it("lets light and dark override the system preference", () => {
    expect(resolveBaseMode("light", true)).toBe("light");
    expect(resolveBaseMode("dark", false)).toBe("dark");
  });

  it("lets the page theme mode drive the chrome mode", () => {
    expect(resolveUiMode("light", "dark")).toBe("dark");
    expect(resolveUiMode("dark", "light")).toBe("light");
    expect(resolveUiMode("light", "light")).toBe("light");
    expect(resolveUiMode("dark", null)).toBe("dark");
    expect(resolveUiMode("light", null)).toBe("light");
  });

  it("round-trips the stored preference under tilink:base-mode", () => {
    const state: StorageState = {};
    (globalThis as { localStorage?: unknown }).localStorage =
      createStorage(state);

    expect(BASE_MODE_STORAGE_KEY).toBe("tilink:base-mode");
    expect(loadBaseMode()).toBe("auto");

    saveBaseMode("dark");
    expect(state["tilink:base-mode"]).toBe("dark");
    expect(loadBaseMode()).toBe("dark");

    saveBaseMode("light");
    expect(loadBaseMode()).toBe("light");

    state["tilink:base-mode"] = "purple";
    expect(loadBaseMode()).toBe("auto");
  });

  it("falls back to auto when storage throws", () => {
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };

    expect(loadBaseMode()).toBe("auto");
    expect(() => saveBaseMode("dark")).not.toThrow();
  });

  it("applies dark and light classes plus color-scheme on the root", () => {
    const classes = new Set<string>();
    const root = {
      classList: {
        toggle: (name: string, force: boolean) => {
          if (force) {
            classes.add(name);
          } else {
            classes.delete(name);
          }
        },
      },
      style: {} as Record<string, string>,
    };

    applyBaseMode("dark", root as unknown as Element);
    expect(classes.has("dark")).toBe(true);
    expect(classes.has("light")).toBe(false);
    expect(root.style.colorScheme).toBe("dark");

    applyBaseMode("light", root as unknown as Element);
    expect(classes.has("dark")).toBe(false);
    expect(classes.has("light")).toBe(true);
    expect(root.style.colorScheme).toBe("light");
  });

  it("keeps ThemeProvider out of document root mutations", () => {
    const source = readFileSync(
      join(
        process.cwd(),
        "resources",
        "js",
        "shared",
        "components",
        "theme",
        "ThemeProvider.tsx",
      ),
      "utf8",
    );

    expect(source).not.toContain("document.documentElement");
    expect(source).not.toContain("dataset.theme");
    expect(source).toContain("setPageMode(mode)");
  });
});
