import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { THEMES } from "@/themes/themeTokens";

const SRC_DIR = join(process.cwd(), "resources", "js");
const THEME_IDS = THEMES.map((theme) => theme.id);

const ROOT_THEME_MODULES = new Set([
  "themeColor",
  "themeTokens",
  "themeTypes",
  "themeUi",
  "themeUiTypes",
  "tintPreference",
]);

const OUTSIDE_DIRS = ["pages", "features", "shared"];

function listFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => entry.endsWith(".ts") || entry.endsWith(".tsx"))
    .map((entry) => join(dir, entry));
}

function readSource(path: string): string {
  return readFileSync(path, "utf8");
}

describe("theme boundaries", () => {
  it("keeps theme modules out of app, features and shared", () => {
    for (const directory of OUTSIDE_DIRS) {
      for (const file of listFiles(join(SRC_DIR, directory))) {
        const source = readSource(file);

        for (const match of source.matchAll(/@\/themes\/([A-Za-z0-9-]+)/g)) {
          expect(ROOT_THEME_MODULES.has(match[1])).toBe(true);
        }
      }
    }
  });

  it("keeps theme modules independent from each other", () => {
    for (const themeId of THEME_IDS) {
      const directory = join(SRC_DIR, "themes", themeId);

      for (const file of listFiles(directory)) {
        const source = readSource(file);

        for (const match of source.matchAll(/@\/themes\/([A-Za-z0-9-]+)/g)) {
          const target = match[1];

          expect(
            target === themeId ||
              target === "kit" ||
              ROOT_THEME_MODULES.has(target),
          ).toBe(true);
        }

        for (const otherId of THEME_IDS.filter((id) => id !== themeId)) {
          expect(source).not.toContain(`@/themes/${otherId}/`);
          expect(source).not.toContain(`../${otherId}/`);
        }
      }
    }
  });

  it("keeps the theme kit independent from themes", () => {
    for (const file of listFiles(join(SRC_DIR, "themes", "kit"))) {
      const source = readSource(file);

      for (const themeId of THEME_IDS) {
        expect(source).not.toContain(`@/themes/${themeId}/`);
        expect(source).not.toContain(`../${themeId}/`);
      }
    }
  });
});
