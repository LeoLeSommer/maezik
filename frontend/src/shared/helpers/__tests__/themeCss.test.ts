import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  resolveThemeColors,
  THEMES,
  TINTS,
  toCssVariables,
  type ThemeMode,
} from "@/shared/helpers/themeTokens";

const THEME_CSS = readFileSync(
  join(process.cwd(), "src/app/globals.css"),
  "utf8",
);

function readBlock(selector: string): Record<string, string> {
  const start = THEME_CSS.indexOf(`${selector} {`);

  if (start === -1) {
    return {};
  }

  const bodyStart = THEME_CSS.indexOf("{", start) + 1;
  const bodyEnd = THEME_CSS.indexOf("}", bodyStart);
  const body = THEME_CSS.slice(bodyStart, bodyEnd);
  const tokens: Record<string, string> = {};

  for (const match of body.matchAll(/(--[a-z-]+):\s*([^;]+);/g)) {
    tokens[match[1]] = match[2].trim().toLowerCase();
  }

  return tokens;
}

function expectBlock(
  selector: string,
  colors: ReturnType<typeof resolveThemeColors>,
) {
  const block = readBlock(selector);

  expect(Object.keys(block).length).toBeGreaterThan(0);

  for (const [token, value] of Object.entries(toCssVariables(colors))) {
    expect(block[token]).toBe(value.toLowerCase());
  }
}

const TINTABLE_THEME_CASES = THEMES.filter((theme) => theme.tint !== null).map(
  (theme) => theme.id,
);

const FIXED_THEME_CASES = THEMES.filter((theme) => theme.tint === null).map(
  (theme) => theme.id,
);

const MODES: readonly ThemeMode[] = ["light", "dark"];

describe("theme CSS", () => {
  it.each(TINTABLE_THEME_CASES)(
    "matches the generated base tokens for %s",
    (themeId) => {
      for (const mode of MODES) {
        for (const tint of TINTS) {
          const selector =
            mode === "dark"
              ? `.dark[data-tint="${tint.id}"]`
              : `[data-tint="${tint.id}"]`;

          expectBlock(selector, resolveThemeColors(themeId, tint.id, mode));
        }
      }
    },
  );

  it.each(FIXED_THEME_CASES)(
    "matches the generated tokens for %s",
    (themeId) => {
      expectBlock(
        `:root[data-theme="${themeId}"]`,
        resolveThemeColors(themeId),
      );
    },
  );
});
