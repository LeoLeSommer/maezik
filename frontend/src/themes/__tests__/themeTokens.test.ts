import { contrastRatio } from "@/themes/themeColor";
import {
  DEFAULT_MODE,
  DEFAULT_THEME_ID,
  DEFAULT_TINTS,
  getTheme,
  getTint,
  isThemeId,
  isTintId,
  resolveThemeColors,
  resolveThemeMode,
  THEMES,
  TINTS,
  toCssVariables,
  type ThemeMode,
} from "@/themes/themeTokens";

const HEX_COLOR = /^#[0-9A-F]{6}$/;

const MODES: readonly ThemeMode[] = ["light", "dark"];

const TINT_THEMES = THEMES.filter((theme) => theme.tint !== null);
const FIXED_THEMES = THEMES.filter((theme) => theme.tint === null);

describe("theme tokens", () => {
  it("exposes a default theme that exists", () => {
    expect(isThemeId(DEFAULT_THEME_ID)).toBe(true);
    expect(isTintId(DEFAULT_TINTS[DEFAULT_THEME_ID])).toBe(true);
  });

  it.each(TINT_THEMES.map((theme) => theme.id))(
    "resolves every tint in both modes for %s",
    (themeId) => {
      for (const mode of MODES) {
        for (const tint of TINTS) {
          const colors = resolveThemeColors(themeId, tint.id, mode);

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
      }
    },
  );

  it.each(FIXED_THEMES.map((theme) => theme.id))(
    "resolves the fixed palette for %s whatever tint and mode are passed",
    (themeId) => {
      const colors = resolveThemeColors(themeId);
      const primary =
        themeId === "pop-punk" ? getTint("rose").dark : getTint("amber").light;

      expect(resolveThemeColors(themeId, "ocean", "light")).toEqual(colors);
      expect(resolveThemeColors(themeId, "ocean", "dark")).toEqual(colors);
      expect(colors.primary).toBe(primary);
      expect(colors.ring).toBe(colors.primary);
      expect(
        contrastRatio(colors.primary, colors.primaryForeground),
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(colors.background, colors.foreground),
      ).toBeGreaterThanOrEqual(4.5);

      for (const value of Object.values(colors)) {
        expect(value).toMatch(HEX_COLOR);
      }
    },
  );

  it("keeps tint, mode and wallpaper as parameters of the themes that declare them", () => {
    expect(DEFAULT_TINTS).toEqual({
      basic: "sage",
      dots: "ocean",
      stripes: "plum",
      cracks: "terracotta",
    });
    expect(getTheme("pop-punk").tint).toBeNull();
    expect(getTheme("hippie").tint).toBeNull();

    expect(getTheme("basic").mode).toBeNull();
    expect(getTheme("dots").mode).toBeNull();
    expect(getTheme("stripes").mode).toBeNull();
    expect(getTheme("cracks").mode).toBeNull();

    expect(getTheme("basic").wallpaper).toBe(true);
    expect(getTheme("dots").wallpaper).toBe(false);
    expect(getTheme("stripes").wallpaper).toBe(false);
    expect(getTheme("cracks").wallpaper).toBe(false);
    expect(getTheme("pop-punk").wallpaper).toBe(false);
    expect(getTheme("hippie").wallpaper).toBe(false);
  });

  it("exposes the accent palette size per theme", () => {
    expect(getTheme("basic").accents).toBe(1);
    expect(getTheme("dots").accents).toBe(1);
    expect(getTheme("stripes").accents).toBe(1);
    expect(getTheme("cracks").accents).toBe(1);
    expect(getTheme("pop-punk").accents).toBe(6);
    expect(getTheme("hippie").accents).toBe(6);
  });

  it("resolves the mode from the theme when it is fixed", () => {
    expect(resolveThemeMode("basic", "light")).toBe("light");
    expect(resolveThemeMode("basic", "dark")).toBe("dark");
    expect(resolveThemeMode("dots", "dark")).toBe("dark");
    expect(resolveThemeMode("stripes", "dark")).toBe("dark");
    expect(resolveThemeMode("cracks", "light")).toBe("light");
    expect(resolveThemeMode("pop-punk", "light")).toBe("dark");
    expect(resolveThemeMode("hippie", "dark")).toBe("light");
  });

  it("defaults to the light mode", () => {
    expect(DEFAULT_MODE).toBe("light");
    expect(resolveThemeColors("basic", "sage")).toEqual(
      resolveThemeColors("basic", "sage", "light"),
    );
  });

  it("ships fixed-palette themes with their own base colors", () => {
    const light = resolveThemeColors("basic", "sage", "light");
    const popPunk = resolveThemeColors("pop-punk");
    const hippie = resolveThemeColors("hippie");

    expect(getTheme("pop-punk").mode).toBe("dark");
    expect(getTheme("hippie").mode).toBe("light");

    expect(popPunk.background).not.toBe(light.background);
    expect(popPunk.background).not.toBe(hippie.background);
    expect(hippie.background).not.toBe(light.background);
    expect(
      contrastRatio(popPunk.background, popPunk.foreground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(hippie.background, hippie.foreground),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("reuses the basic bases for the texture themes", () => {
    for (const mode of MODES) {
      expect(resolveThemeColors("dots", "ocean", mode)).toEqual(
        resolveThemeColors("basic", "ocean", mode),
      );
      expect(resolveThemeColors("stripes", "plum", mode)).toEqual(
        resolveThemeColors("basic", "plum", mode),
      );
      expect(resolveThemeColors("cracks", "terracotta", mode)).toEqual(
        resolveThemeColors("basic", "terracotta", mode),
      );
    }
  });

  it("keeps the light and dark neutral bases distinct", () => {
    const light = resolveThemeColors("basic", "sage", "light");
    const dark = resolveThemeColors("basic", "sage", "dark");

    expect(light.background).not.toBe(dark.background);
    expect(light.foreground).not.toBe(dark.foreground);
    expect(light.card).not.toBe(dark.card);
    expect(
      contrastRatio(dark.background, dark.foreground),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("moves accent tokens with the tint without touching neutrals", () => {
    const sage = resolveThemeColors("basic", "sage", "light");
    const ocean = resolveThemeColors("basic", "ocean", "light");

    expect(ocean.primary).not.toBe(sage.primary);
    expect(ocean.surface).not.toBe(sage.surface);
    expect(ocean.secondary).not.toBe(sage.secondary);
    expect(ocean.background).toBe(sage.background);
    expect(ocean.foreground).toBe(sage.foreground);
  });

  it("validates theme and tint ids", () => {
    expect(isThemeId("basic")).toBe(true);
    expect(isThemeId("pop-punk")).toBe(true);
    expect(isThemeId("hippie")).toBe(true);
    expect(isThemeId("basic-light")).toBe(false);
    expect(isThemeId("basic-dark")).toBe(false);
    expect(isThemeId("unknown")).toBe(false);
    expect(isTintId("ocean")).toBe(true);
    expect(isTintId("unknown")).toBe(false);
  });
});
