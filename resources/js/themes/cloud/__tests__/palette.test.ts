import {
  CLOUD_ACCENTS,
  CLOUD_NEUTRALS,
  CLOUD_POSTER,
  CLOUD_PRIMARY,
  CLOUD_VIDEO,
} from "@/themes/cloud/palette";
import { contrastRatio } from "@/themes/themeColor";
import { resolveThemeColors } from "@/themes/themeTokens";

const HEX_COLOR = /^#[0-9A-F]{6}$/;

const colors = resolveThemeColors("cloud");

describe("cloud palette", () => {
  it("exposes six distinct accent halos", () => {
    expect(CLOUD_ACCENTS).toHaveLength(6);
    expect(new Set(CLOUD_ACCENTS).size).toBe(6);

    for (const accent of CLOUD_ACCENTS) {
      expect(accent).toMatch(HEX_COLOR);
    }
  });

  it("keeps the fixed palette and primary on the settled values", () => {
    expect(CLOUD_PRIMARY).toBe("#8C5F1C");
    expect(colors.primary).toBe(CLOUD_PRIMARY);
    expect(colors.background).toBe(CLOUD_NEUTRALS.background);
    expect(colors.card).toBe(CLOUD_NEUTRALS.card);

    for (const value of Object.values(colors)) {
      expect(value).toMatch(HEX_COLOR);
    }
  });

  it("keeps text and controls above the contrast floors", () => {
    expect(
      contrastRatio(colors.background, colors.foreground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.card, colors.foreground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.card, colors.mutedForeground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.primary, colors.primaryForeground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.surface, colors.surfaceForeground),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(colors.muted, colors.mutedForeground),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("points the scene assets at the committed cloud textures", () => {
    expect(CLOUD_POSTER).toBe("/textures/cloud-poster.webp");
    expect(CLOUD_VIDEO.high).toEqual({
      mp4: "/textures/cloud-1080.mp4",
      webm: "/textures/cloud-1080.webm",
    });
    expect(CLOUD_VIDEO.low).toEqual({
      mp4: "/textures/cloud-720.mp4",
      webm: "/textures/cloud-720.webm",
    });
  });
});
