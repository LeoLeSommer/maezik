import {
  contrastRatio,
  hexToHue,
  hexToRgb,
  hslToHex,
  mixHex,
  pickContrastColor,
  relativeLuminance,
  rgbToHex,
  toRgbTriplet,
} from "@/themes/themeColor";

describe("theme color helpers", () => {
  it("parses and serializes hex colors", () => {
    expect(hexToRgb("#FF8000")).toEqual({ r: 255, g: 128, b: 0 });
    expect(rgbToHex({ r: 255, g: 128, b: 0 })).toBe("#FF8000");
    expect(toRgbTriplet("#5B7F6B")).toBe("91 127 107");
  });

  it("rejects invalid hex values", () => {
    expect(() => hexToRgb("nope")).toThrow();
  });

  it("mixes colors at the endpoints and midpoint", () => {
    expect(mixHex("#000000", "#FFFFFF", 0)).toBe("#000000");
    expect(mixHex("#000000", "#FFFFFF", 1)).toBe("#FFFFFF");
    expect(mixHex("#000000", "#FFFFFF", 0.5)).toBe("#808080");
    expect(mixHex("#000000", "#FFFFFF", 2)).toBe("#FFFFFF");
  });

  it("computes luminance and contrast ratios", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
  });

  it("picks the most readable foreground", () => {
    expect(pickContrastColor("#F7F6F2")).toBe("#14191B");
    expect(pickContrastColor("#14191B")).toBe("#F7F6F2");
    expect(
      contrastRatio(pickContrastColor("#5B7F6B"), "#5B7F6B"),
    ).toBeGreaterThanOrEqual(4);
  });

  it("converts HSL to uppercase hex and normalises the hue", () => {
    expect(hslToHex(0, 100, 50)).toBe("#FF0000");
    expect(hslToHex(60, 100, 50)).toBe("#FFFF00");
    expect(hslToHex(120, 100, 50)).toBe("#00FF00");
    expect(hslToHex(240, 100, 50)).toBe("#0000FF");
    expect(hslToHex(-60, 100, 50)).toBe(hslToHex(300, 100, 50));
    expect(hslToHex(420, 100, 50)).toBe(hslToHex(60, 100, 50));
    expect(hslToHex(360, 100, 50)).toBe("#FF0000");
    expect(hslToHex(210, 0, 50)).toBe("#808080");
  });

  it("reads the rounded hue of a hex colour and round-trips HSL hues", () => {
    expect(hexToHue("#FF0000")).toBe(0);
    expect(hexToHue("#00FF00")).toBe(120);
    expect(hexToHue("#0000FF")).toBe(240);
    expect(hexToHue("#808080")).toBe(0);

    for (let hue = 0; hue <= 359; hue += 1) {
      const roundTrip = hexToHue(hslToHex(hue, 100, 50));
      expect(Math.abs(roundTrip - hue)).toBeLessThanOrEqual(1);
    }
  });
});
