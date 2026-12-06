import { contrastRatio } from "@/shared/helpers/themeColor";
import {
  DEFAULT_THEME_PREFERENCE,
  DEFAULT_TINTS,
  getTheme,
  getThemeIdForMode,
  getTint,
  isThemeId,
  isTintId,
  resolveThemeColors,
  THEMES,
  TINTS,
  toCssVariables,
} from "@/shared/helpers/themeTokens";

const HEX_COLOR = /^#[0-9A-F]{6}$/;

describe("theme tokens", () => {
  it("exposes a default preference that exists", () => {
    expect(isThemeId(DEFAULT_THEME_PREFERENCE.themeId)).toBe(true);
    expect(isTintId(DEFAULT_THEME_PREFERENCE.tintId)).toBe(true);
  });

  it.each(THEMES.map((theme) => theme.id))(
    "resolves every tint for %s",
    (themeId) => {
      const mode = getTheme(themeId).mode;

      for (const tint of TINTS) {
        const colors = resolveThemeColors(themeId, tint.id);

        for (const value of Object.values(colors)) {
          expect(value).toMatch(HEX_COLOR);
        }

        expect(colors.primary).toBe(getTint(tint.id)[mode]);
        expect(colors.ring).toBe(colors.primary);
        expect(
          contrastRatio(colors.primary, colors.primaryForeground),
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrastRatio(colors.background, colors.foreground),
        ).toBeGreaterThanOrEqual(4.5);

        const cssVariables = toCssVariables(colors);

        for (const value of Object.values(cssVariables)) {
          expect(value).toMatch(HEX_COLOR);
        }
      }
    },
  );

  it("defaults both modes to sage and maps modes to theme ids", () => {
    expect(DEFAULT_TINTS).toEqual({ light: "sage", dark: "sage" });
    expect(getThemeIdForMode("light")).toBe("basic-light");
    expect(getThemeIdForMode("dark")).toBe("basic-dark");
  });

  it("keeps the light and dark neutral bases distinct", () => {
    const light = resolveThemeColors("basic-light", "sage");
    const dark = resolveThemeColors("basic-dark", "sage");

    expect(light.background).not.toBe(dark.background);
    expect(light.foreground).not.toBe(dark.foreground);
    expect(light.card).not.toBe(dark.card);
    expect(
      contrastRatio(dark.background, dark.foreground),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("moves accent tokens with the tint without touching neutrals", () => {
    const sage = resolveThemeColors("basic-light", "sage");
    const ocean = resolveThemeColors("basic-light", "ocean");

    expect(ocean.primary).not.toBe(sage.primary);
    expect(ocean.surface).not.toBe(sage.surface);
    expect(ocean.secondary).not.toBe(sage.secondary);
    expect(ocean.background).toBe(sage.background);
    expect(ocean.foreground).toBe(sage.foreground);
  });

  it("validates theme and tint ids", () => {
    expect(isThemeId("basic-dark")).toBe(true);
    expect(isThemeId("unknown")).toBe(false);
    expect(isTintId("ocean")).toBe(true);
    expect(isTintId("unknown")).toBe(false);
  });
});
