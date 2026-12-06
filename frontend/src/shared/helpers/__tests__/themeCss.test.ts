import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  getThemeIdForMode,
  resolveThemeColors,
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

describe("theme CSS", () => {
  it.each(TINTS.map((tint) => tint.id))(
    "matches the generated tokens for %s",
    (tintId) => {
      const light = readBlock(`[data-tint="${tintId}"]`);
      const dark = readBlock(`.dark[data-tint="${tintId}"]`);
      const lightExpected = toCssVariables(
        resolveThemeColors(getThemeIdForMode("light"), tintId),
      );
      const darkExpected = toCssVariables(
        resolveThemeColors(getThemeIdForMode("dark"), tintId),
      );

      for (const [token, value] of Object.entries(lightExpected)) {
        expect(light[token]).toBe(value.toLowerCase());
      }

      for (const [token, value] of Object.entries(darkExpected)) {
        expect(dark[token]).toBe(value.toLowerCase());
      }
    },
  );
});
