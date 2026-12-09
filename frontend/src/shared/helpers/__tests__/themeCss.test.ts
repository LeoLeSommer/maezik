import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  resolveThemeColors,
  THEMES,
  TINTS,
  toCssVariables,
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

const AMBIENCE_CASES = THEMES.filter((theme) => theme.ambience).flatMap(
  (theme) => TINTS.map((tint) => ({ themeId: theme.id, tintId: tint.id })),
);

describe("theme CSS", () => {
  it.each(TINTS.map((tint) => tint.id))(
    "matches the generated base tokens for %s",
    (tintId) => {
      expectBlock(
        `[data-tint="${tintId}"]`,
        resolveThemeColors("basic-light", tintId),
      );
      expectBlock(
        `.dark[data-tint="${tintId}"]`,
        resolveThemeColors("basic-dark", tintId),
      );
    },
  );

  it.each(AMBIENCE_CASES)(
    "matches the generated tokens for $themeId/$tintId",
    ({ themeId, tintId }) => {
      expectBlock(
        `[data-theme="${themeId}"][data-tint="${tintId}"]`,
        resolveThemeColors(themeId, tintId),
      );
    },
  );
});
