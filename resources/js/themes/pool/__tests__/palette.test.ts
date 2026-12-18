import {
  POOL_ACCENTS,
  POOL_DARK,
  POOL_LIGHT,
  POOL_PREVIEW_BACKDROP,
  POOL_PREVIEW_CARD,
  POOL_SCENE_COLORS,
  poolPreviewBackdrop,
  toUnitRgb,
} from "@/themes/pool/palette";
import { contrastRatio } from "@/themes/themeColor";
import { resolveThemeColors } from "@/themes/themeTokens";

const HEX_COLOR = /^#[0-9A-F]{6}$/;
const MODES = ["light", "dark"] as const;

describe("pool palette", () => {
  it("exports valid anchor palettes for both modes", () => {
    expect(POOL_LIGHT.primary).toBe("#0E8496");
    expect(POOL_DARK.primary).toBe("#4FD3E1");

    for (const palette of [POOL_LIGHT, POOL_DARK]) {
      expect(palette.primary).toMatch(HEX_COLOR);

      for (const value of Object.values(palette.neutrals)) {
        expect(value).toMatch(HEX_COLOR);
      }
    }

    expect(POOL_LIGHT.neutrals).toEqual({
      background: "#DFF6F4",
      foreground: "#0A3540",
      card: "#F5FFFD",
      muted: "#C7EBE8",
      mutedForeground: "#37666F",
      border: "#9FD7D6",
      destructive: "#B4544B",
      shadow: "#08333D",
    });
    expect(POOL_DARK.neutrals).toEqual({
      background: "#06202B",
      foreground: "#E6FBFC",
      card: "#0C2E3B",
      muted: "#133B48",
      mutedForeground: "#9BC8D0",
      border: "#1E5563",
      destructive: "#E68E84",
      shadow: "#000000",
    });
  });

  it.each(MODES)("derives the pinned %s tokens", (mode) => {
    const colors = resolveThemeColors("pool", undefined, mode);
    const expected =
      mode === "light"
        ? {
            secondary: "#CAEBEB",
            secondaryForeground: "#0B4D5A",
            surface: "#C2E6E7",
            surfaceForeground: "#0C5664",
            primaryForeground: "#F7F6F2",
          }
        : {
            secondary: "#0F3541",
            secondaryForeground: "#BCF0F4",
            surface: "#15444F",
            surfaceForeground: "#B1EDF3",
            primaryForeground: "#14191B",
          };

    for (const [key, value] of Object.entries(expected)) {
      expect(colors[key as keyof typeof colors]).toBe(value);
    }

    for (const value of Object.values(colors)) {
      expect(value).toMatch(HEX_COLOR);
    }
  });

  it.each(MODES)("meets the contrast floors in %s mode", (mode) => {
    const colors = resolveThemeColors("pool", undefined, mode);

    expect(
      contrastRatio(colors.background, colors.foreground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.muted, colors.mutedForeground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.primary, colors.primaryForeground),
    ).toBeGreaterThanOrEqual(3);
    expect(
      contrastRatio(colors.card, colors.foreground),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("ships six accents per mode", () => {
    for (const mode of MODES) {
      expect(POOL_ACCENTS[mode]).toHaveLength(6);

      for (const accent of POOL_ACCENTS[mode]) {
        expect(accent).toMatch(HEX_COLOR);
      }
    }

    expect(POOL_ACCENTS.light).toEqual([
      "#16B3C4",
      "#3E8FD8",
      "#4EC6A3",
      "#F2B65A",
      "#F08BA0",
      "#227C8E",
    ]);
    expect(POOL_ACCENTS.dark).toEqual([
      "#3FD3E1",
      "#6FA8F2",
      "#6ADBB6",
      "#F4C470",
      "#F2A2B5",
      "#4FA5B8",
    ]);
  });

  it("exposes the caustic scene colours for both modes", () => {
    expect(POOL_SCENE_COLORS.light).toEqual({
      water: "#2EBFCC",
      deep: "#0C869B",
      light: "#F2FFFD",
      tile: "#0A6E80",
    });
    expect(POOL_SCENE_COLORS.dark).toEqual({
      water: "#0E6678",
      deep: "#03141C",
      light: "#D6FFFB",
      tile: "#042A36",
    });

    for (const colors of Object.values(POOL_SCENE_COLORS)) {
      for (const value of Object.values(colors)) {
        expect(value).toMatch(HEX_COLOR);
      }
    }
  });

  it("builds distinct static backdrops for light and dark modes", () => {
    const light = poolPreviewBackdrop("light");
    const dark = poolPreviewBackdrop("dark");

    expect(light).toContain("radial-gradient");
    expect(dark).toContain("radial-gradient");
    expect(light).toContain("#DFF6F4");
    expect(light).toContain("#2EBFCC");
    expect(dark).toContain("#0C2E3B");
    expect(dark).toContain("#03141C");
    expect(dark).not.toBe(light);
  });

  it("pins the baked picker preview backdrops per mode", () => {
    expect(POOL_PREVIEW_BACKDROP).toEqual({
      light: "/textures/pool-preview-light.webp",
      dark: "/textures/pool-preview-dark.webp",
    });
  });

  it("pins the preview mock card surfaces per mode", () => {
    expect(POOL_PREVIEW_CARD.light.surface).toBe("#F5FFFD");
    expect(POOL_PREVIEW_CARD.dark.surface).toBe("#0C2E3B");
    expect(POOL_PREVIEW_CARD.light.boxShadow).not.toBe(
      POOL_PREVIEW_CARD.dark.boxShadow,
    );
  });

  it("converts colours to unit rgb for the shader", () => {
    expect(toUnitRgb("#FFFFFF")).toEqual([1, 1, 1]);
    expect(toUnitRgb("#000000")).toEqual([0, 0, 0]);
  });
});
