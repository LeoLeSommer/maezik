import { contrastRatio } from "@/shared/helpers/themeColor";
import {
  DEFAULT_THEME_ID,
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
  it("exposes a default theme that exists", () => {
    expect(isThemeId(DEFAULT_THEME_ID)).toBe(true);
    expect(isTintId(DEFAULT_TINTS[DEFAULT_THEME_ID])).toBe(true);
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

  it("defaults each theme to its curated tint and maps modes to theme ids", () => {
    expect(DEFAULT_TINTS).toEqual({
      "basic-light": "sage",
      "basic-dark": "sage",
      christmas: "amber",
      space: "plum",
      "pop-punk": "rose",
      hippie: "amber",
    });
    expect(getThemeIdForMode("light")).toBe("basic-light");
    expect(getThemeIdForMode("dark")).toBe("basic-dark");
  });

  it("ships ambience themes with their own base colors", () => {
    const light = resolveThemeColors("basic-light", "sage");
    const christmas = resolveThemeColors("christmas", "amber");
    const space = resolveThemeColors("space", "plum");
    const popPunk = resolveThemeColors("pop-punk", "rose");
    const hippie = resolveThemeColors("hippie", "amber");

    expect(getTheme("christmas").mode).toBe("dark");
    expect(getTheme("christmas").ambience).toBe("snow");
    expect(getTheme("space").mode).toBe("dark");
    expect(getTheme("space").ambience).toBe("stars");
    expect(getTheme("pop-punk").mode).toBe("dark");
    expect(getTheme("pop-punk").ambience).toBe("zine");
    expect(getTheme("hippie").mode).toBe("light");
    expect(getTheme("hippie").ambience).toBe("petals");

    expect(christmas.background).not.toBe(light.background);
    expect(space.background).not.toBe(christmas.background);
    expect(popPunk.background).not.toBe(christmas.background);
    expect(popPunk.background).not.toBe(hippie.background);
    expect(hippie.background).not.toBe(light.background);
    expect(
      contrastRatio(christmas.background, christmas.foreground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(space.background, space.foreground),
    ).toBeGreaterThanOrEqual(4.5);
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
    expect(isThemeId("christmas")).toBe(true);
    expect(isThemeId("space")).toBe(true);
    expect(isThemeId("pop-punk")).toBe(true);
    expect(isThemeId("hippie")).toBe(true);
    expect(isThemeId("unknown")).toBe(false);
    expect(isTintId("ocean")).toBe(true);
    expect(isTintId("unknown")).toBe(false);
  });
});
