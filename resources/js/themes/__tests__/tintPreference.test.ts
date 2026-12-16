import {
  applyDefaultTint,
  applyTintHue,
  applyTintPreset,
} from "@/themes/tintPreference";

describe("tint preference helpers", () => {
  it("clears the custom hue when a preset is picked", () => {
    const settings = {
      tints: { dots: "ocean" as const },
      tintHues: { basic: 120, stripes: 200 },
    };

    const next = applyTintPreset(settings, "basic", "rose");

    expect(next.tints).toEqual({ dots: "ocean", basic: "rose" });
    expect(next.tintHues).toEqual({ stripes: 200 });
    expect(settings.tintHues).toEqual({ basic: 120, stripes: 200 });
  });

  it("clears the preset when a custom hue is picked", () => {
    const settings = {
      tints: { basic: "sage" as const, dots: "ocean" as const },
      tintHues: { stripes: 200 },
    };

    const next = applyTintHue(settings, "basic", 42);

    expect(next.tints).toEqual({ dots: "ocean" });
    expect(next.tintHues).toEqual({ stripes: 200, basic: 42 });
    expect(settings.tints).toEqual({ basic: "sage", dots: "ocean" });
  });

  it("ignores invalid hues and fixed-palette themes", () => {
    const settings = {
      tints: { basic: "sage" as const },
      tintHues: {},
    };

    expect(applyTintHue(settings, "basic", 360)).toBe(settings);
    expect(applyTintHue(settings, "basic", 12.5)).toBe(settings);
    expect(applyTintHue(settings, "pop-punk", 120)).toBe(settings);
    expect(applyTintPreset(settings, "pop-punk", "rose")).toBe(settings);
  });

  it("adds the default preset only when the theme has neither preset nor hue", () => {
    const empty = { tints: {}, tintHues: {} };

    expect(applyDefaultTint(empty, "dots")).toEqual({
      tints: { dots: "ocean" },
      tintHues: {},
    });

    const withHue = { tints: {}, tintHues: { dots: 90 } };
    expect(applyDefaultTint(withHue, "dots")).toBe(withHue);

    const withPreset = { tints: { dots: "plum" as const }, tintHues: {} };
    expect(applyDefaultTint(withPreset, "dots")).toBe(withPreset);
    expect(applyDefaultTint(empty, "pop-punk")).toBe(empty);
  });
});
