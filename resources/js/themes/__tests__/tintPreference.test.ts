import { getTheme } from "@/themes/themeTokens";
import { resolveThemeTint } from "@/themes/tintPreference";

describe("resolveThemeTint", () => {
  it("falls back to each theme's own default until a global choice exists", () => {
    expect(resolveThemeTint(getTheme("basic"))).toEqual({ tintId: "sage" });
    expect(resolveThemeTint(getTheme("dots"))).toEqual({ tintId: "ocean" });
    expect(resolveThemeTint(getTheme("stripes"))).toEqual({ tintId: "plum" });
    expect(resolveThemeTint(getTheme("cracks"))).toEqual({
      tintId: "terracotta",
    });
  });

  it("applies the global preset to every tintable theme", () => {
    expect(resolveThemeTint(getTheme("basic"), "rose")).toEqual({
      tintId: "rose",
    });
    expect(resolveThemeTint(getTheme("dots"), "rose")).toEqual({
      tintId: "rose",
    });
    expect(resolveThemeTint(getTheme("cracks"), "sage")).toEqual({
      tintId: "sage",
    });
  });

  it("applies the global hue to every tintable theme", () => {
    expect(resolveThemeTint(getTheme("basic"), undefined, 210)).toEqual({
      hue: 210,
    });
    expect(resolveThemeTint(getTheme("stripes"), "rose", 210)).toEqual({
      hue: 210,
    });
  });

  it("ignores invalid values and falls back to the theme default", () => {
    expect(resolveThemeTint(getTheme("basic"), undefined, 360)).toEqual({
      tintId: "sage",
    });
    expect(resolveThemeTint(getTheme("dots"), "unknown" as never)).toEqual({
      tintId: "ocean",
    });
  });

  it("ignores the global tint on fixed-palette themes", () => {
    expect(resolveThemeTint(getTheme("pop-punk"), "rose")).toEqual({});
    expect(resolveThemeTint(getTheme("pop-punk"), undefined, 210)).toEqual({});
    expect(resolveThemeTint(getTheme("hippie"), "rose")).toEqual({});
    expect(resolveThemeTint(getTheme("hippie"), undefined, 210)).toEqual({});
    expect(resolveThemeTint(getTheme("pool"), "rose")).toEqual({});
    expect(resolveThemeTint(getTheme("pool"), undefined, 210)).toEqual({});
  });
});
