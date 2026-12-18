import {
  COMPANION_MIX,
  COMPANION_WASHES,
  derivePigments,
  deriveWashPalette,
  GRAIN_DARK_SCALE,
  GLASS,
  hexToRgba,
  PREVIEW_BACKDROP,
  PREVIEW_BASE_PRIMARY,
  previewTintFilter,
  RAY_DARK_SCALE,
  toAbsorbance,
  toUnitRgb,
  WASH_DARK_MAX_OPACITY,
  washBackdrop,
} from "@/themes/aquarelle/palette";
import { mixHex } from "@/themes/themeColor";
import { resolveThemeColors, TINTS } from "@/themes/themeTokens";

const HEX_COLOR = /^#[0-9A-F]{6}$/;

const plumLight = resolveThemeColors("aquarelle", "plum", "light");
const plumDark = resolveThemeColors("aquarelle", "plum", "dark");
const oceanLight = resolveThemeColors("aquarelle", "ocean", "light");
const sageLight = resolveThemeColors("aquarelle", "sage", "light");

describe("aquarelle palette", () => {
  it("derives valid pigments from the primary and companion washes", () => {
    const pigments = derivePigments(plumLight);

    expect(pigments).toHaveLength(1 + COMPANION_WASHES.length);
    expect(pigments[0]).toBe(plumLight.primary);

    for (const pigment of pigments) {
      expect(pigment).toMatch(HEX_COLOR);
    }

    COMPANION_WASHES.forEach((companion, index) => {
      expect(pigments[index + 1]).toBe(
        mixHex(plumLight.primary, companion, COMPANION_MIX),
      );
      expect(pigments[index + 1]).not.toBe(plumLight.primary);
    });
  });

  it("moves the pigments with the tint without touching the paper", () => {
    const plum = derivePigments(plumLight);
    const ocean = derivePigments(oceanLight);
    const sage = derivePigments(sageLight);

    expect(ocean[0]).toBe(oceanLight.primary);
    expect(ocean).not.toEqual(plum);
    expect(sage).not.toEqual(plum);
    expect(plumLight.background).toBe(oceanLight.background);
    expect(plumLight.background).toBe(sageLight.background);

    for (const pigment of [...plum, ...ocean, ...sage]) {
      expect(pigment).toMatch(HEX_COLOR);
    }
  });

  it("caps the dark wash opacity and scales rays and paper grain", () => {
    const light = deriveWashPalette(plumLight, "light");
    const dark = deriveWashPalette(plumDark, "dark");

    expect(light.paper).toBe(plumLight.background);
    expect(light.dark).toBe(false);
    expect(light.rayScale).toBe(1);
    expect(light.grainScale).toBe(1);
    expect(light.washOpacity).toBeLessThanOrEqual(WASH_DARK_MAX_OPACITY);

    expect(dark.paper).toBe(plumDark.background);
    expect(dark.paper).not.toBe(light.paper);
    expect(dark.dark).toBe(true);
    expect(dark.washOpacity).toBeLessThanOrEqual(0.55);
    expect(dark.rayScale).toBe(RAY_DARK_SCALE);
    expect(dark.grainScale).toBe(GRAIN_DARK_SCALE);
    expect(dark.pigments).toEqual(derivePigments(plumDark));
  });

  it("converts colours to unit rgb and subtractive absorbance", () => {
    expect(toUnitRgb("#FFFFFF")).toEqual([1, 1, 1]);
    expect(toUnitRgb("#000000")).toEqual([0, 0, 0]);
    expect(toAbsorbance("#FFFFFF")).toEqual([0, 0, 0]);
    expect(toAbsorbance("#000000")).toEqual([1, 1, 1]);
    expect(hexToRgba("#7D6399", 0.5)).toBe("rgba(125, 99, 153, 0.5)");
    expect(hexToRgba("#7D6399", 2)).toBe("rgba(125, 99, 153, 1)");
  });

  it("builds a static wash backdrop from the derived washes", () => {
    const light = washBackdrop(plumLight, "light");
    const dark = washBackdrop(plumDark, "dark");
    const pigments = derivePigments(plumLight);

    expect(light).toContain("radial-gradient");
    expect(light).toContain(hexToRgba(pigments[0], 0.5));
    expect(light).toContain(hexToRgba(pigments[1], 0.42));
    expect(dark).toContain(hexToRgba(derivePigments(plumDark)[0], 0.4));
    expect(dark).not.toBe(light);
  });

  it("rotates the baked preview artwork to follow the selected tint", () => {
    expect(PREVIEW_BACKDROP.light).toBe(
      "/textures/aquarelle-preview-light.webp",
    );
    expect(PREVIEW_BACKDROP.dark).toBe("/textures/aquarelle-preview-dark.webp");
    expect(PREVIEW_BASE_PRIMARY.light).toBe(plumLight.primary);
    expect(PREVIEW_BASE_PRIMARY.dark).toBe(plumDark.primary);

    expect(previewTintFilter(plumLight, "light")).toBeUndefined();
    expect(previewTintFilter(plumDark, "dark")).toBeUndefined();

    for (const mode of ["light", "dark"] as const) {
      for (const tint of TINTS) {
        const colors = resolveThemeColors("aquarelle", tint.id, mode);
        const filter = previewTintFilter(colors, mode);

        if (tint.id === "plum") {
          expect(filter).toBeUndefined();
        } else {
          expect(filter).toMatch(/^hue-rotate\(-?\d+deg\)$/);
        }
      }
    }
  });

  it("exposes the mockup glass values for both modes", () => {
    expect(GLASS.light.surface).toBe("rgba(255, 255, 255, 0.55)");
    expect(GLASS.light.edge).toBe("rgba(255, 255, 255, 0.8)");
    expect(GLASS.light.shadow).toContain("0 12px 40px rgba(90, 70, 130, 0.1)");
    expect(GLASS.light.shadow).toContain(
      "inset 0 1px 0 rgba(255, 255, 255, 0.85)",
    );
    expect(GLASS.dark.surface).toBe("rgba(30, 28, 36, 0.72)");
    expect(GLASS.dark.edge).toBe("rgba(255, 255, 255, 0.14)");
    expect(GLASS.dark.shadow).toContain("0 12px 40px rgba(0, 0, 0, 0.35)");
    expect(GLASS.dark.shadow).toContain(
      "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
    );
  });
});
