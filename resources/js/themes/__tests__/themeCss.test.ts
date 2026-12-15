import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  resolveThemeColors,
  THEMES,
  TINTS,
  toCssVariables,
  type ThemeMode,
} from "@/themes/themeTokens";

const THEMES_DIR = join(process.cwd(), "resources", "js", "themes");
const AMBIENCE_DIR = join(THEMES_DIR, "ambience");

const BASE_CSS = readCss(join(THEMES_DIR, "base.css"));
const TINTS_CSS = readCss(join(THEMES_DIR, "tints.css"));
const AMBIENCE_CSS = readdirSync(AMBIENCE_DIR)
  .filter((file) => file.endsWith(".css"))
  .map((file) => readCss(join(AMBIENCE_DIR, file)))
  .join("\n");

const MODES: readonly ThemeMode[] = ["light", "dark"];

const THEME_IDS = THEMES.map((theme) => theme.id);
const TINTABLE_THEME_IDS = THEMES.filter((theme) => theme.tint !== null).map(
  (theme) => theme.id,
);
const FIXED_THEME_IDS = THEMES.filter((theme) => theme.tint === null).map(
  (theme) => theme.id,
);
const NON_DEFAULT_TINTS = TINTS.filter((tint) => tint.id !== "sage");

const PALETTE_TOKENS = Object.keys(
  toCssVariables(resolveThemeColors("basic", "sage", "light")),
);

const AMBIENCE_CLASS_PATTERN =
  /\b(ambience-[a-z-]+|theme-preview-(?:dots|stripes|cracks)|theme-profile-(?:dots|stripes|cracks))\b/g;

const CHROME_SELECTOR_PATTERN =
  /\b(theme-toolbar|chrome-neutral|dialog|alert-dialog|popover|sheet|tooltip)\b/i;

function readCss(path: string): string {
  return readFileSync(path, "utf8");
}

function cssSelectors(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors: string[] = [];

  for (const match of withoutComments.matchAll(/([^{}]+)\{/g)) {
    const prelude = match[1].trim();

    if (prelude.length > 0 && !prelude.startsWith("@")) {
      selectors.push(prelude);
    }
  }

  return selectors;
}

function themeCss(themeId: string): string {
  return readCss(join(THEMES_DIR, themeId, "theme.css"));
}

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true })
    .map((entry) => String(entry))
    .filter((entry) => entry.endsWith(".ts") || entry.endsWith(".tsx"))
    .filter((entry) => !entry.includes("__tests__"))
    .map((entry) => join(dir, entry));
}

function readBlock(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);

  if (start === -1) {
    return {};
  }

  const bodyStart = css.indexOf("{", start) + 1;
  const bodyEnd = css.indexOf("}", bodyStart);
  const body = css.slice(bodyStart, bodyEnd);
  const tokens: Record<string, string> = {};

  for (const match of body.matchAll(/(--[a-z-]+):\s*([^;]+);/g)) {
    tokens[match[1]] = match[2].trim().toLowerCase();
  }

  return tokens;
}

function expectBlock(
  css: string,
  selector: string,
  colors: ReturnType<typeof resolveThemeColors>,
) {
  const block = readBlock(css, selector);

  expect(Object.keys(block).length).toBeGreaterThan(0);

  for (const [token, value] of Object.entries(toCssVariables(colors))) {
    expect(block[token]).toBe(value.toLowerCase());
  }
}

describe("theme CSS", () => {
  it("keeps the default palette in sync with the sage tint", () => {
    expectBlock(
      BASE_CSS,
      ":root",
      resolveThemeColors("basic", "sage", "light"),
    );
    expectBlock(BASE_CSS, ".dark", resolveThemeColors("basic", "sage", "dark"));
  });

  it.each(NON_DEFAULT_TINTS)("matches the tint tokens for %s", (tint) => {
    for (const mode of MODES) {
      const selector =
        mode === "dark"
          ? `.dark[data-tint="${tint.id}"]`
          : `[data-tint="${tint.id}"]`;

      expectBlock(
        TINTS_CSS,
        selector,
        resolveThemeColors("basic", tint.id, mode),
      );
    }
  });

  it.each(FIXED_THEME_IDS)("matches the generated tokens for %s", (themeId) => {
    expectBlock(
      themeCss(themeId),
      `:root[data-theme="${themeId}"]`,
      resolveThemeColors(themeId),
    );
  });

  it.each(TINTABLE_THEME_IDS)(
    "keeps palette tokens out of %s/theme.css",
    (themeId) => {
      const css = themeCss(themeId);

      for (const token of PALETTE_TOKENS) {
        expect(css).not.toContain(`${token}:`);
      }
    },
  );

  it.each(THEME_IDS)("ships a normalized theme.css for %s", (themeId) => {
    const path = join(THEMES_DIR, themeId, "theme.css");

    expect(existsSync(path)).toBe(true);
    expect(themeCss(themeId)).toContain(`[data-theme="${themeId}"]`);

    for (const otherId of THEME_IDS.filter((id) => id !== themeId)) {
      expect(themeCss(themeId)).not.toContain(`[data-theme="${otherId}"]`);
    }
  });

  it.each(THEMES)(
    "keeps the accent palette of %s in sync with its CSS",
    (theme) => {
      const indexes = new Set(
        Array.from(themeCss(theme.id).matchAll(/\[data-accent="(\d+)"\]/g)).map(
          (match) => match[1],
        ),
      );

      if (theme.accents > 1) {
        expect(indexes.size).toBe(theme.accents);
      } else {
        expect(indexes.size).toBe(0);
      }
    },
  );

  it("defines every ambience class referenced by a theme module", () => {
    const classNames = new Set<string>();

    for (const file of listSourceFiles(THEMES_DIR)) {
      const source = readFileSync(file, "utf8");

      for (const match of source.matchAll(AMBIENCE_CLASS_PATTERN)) {
        classNames.add(match[1]);
      }
    }

    expect(classNames.size).toBeGreaterThan(0);

    for (const className of classNames) {
      expect(AMBIENCE_CSS).toContain(`.${className}`);
    }
  });

  it.each(THEME_IDS)("keeps the app chrome out of %s/theme.css", (themeId) => {
    const selectors = cssSelectors(themeCss(themeId));

    expect(selectors.length).toBeGreaterThan(0);

    const chromeSelectors = selectors.filter((selector) =>
      CHROME_SELECTOR_PATTERN.test(selector),
    );

    expect(chromeSelectors).toEqual([]);
  });
});
