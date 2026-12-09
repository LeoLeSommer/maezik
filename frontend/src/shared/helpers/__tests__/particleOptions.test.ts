import { getParticleOptions } from "@/shared/helpers/particleOptions";
import { getTheme } from "@/shared/helpers/themeTokens";

type TestOptions = {
  fullScreen?: { enable?: boolean };
  particles?: {
    number?: { value?: number };
    move?: { direction?: string };
    color?: { value?: string[] };
    opacity?: { animation?: { enable?: boolean } };
  };
};

function optionsFor(themeId: "christmas" | "space", compact: boolean) {
  return getParticleOptions(getTheme(themeId), {
    compact,
  }) as unknown as TestOptions | null;
}

describe("particle options", () => {
  it("returns null for themes without an ambience", () => {
    expect(
      getParticleOptions(getTheme("basic-light"), { compact: false }),
    ).toBeNull();
    expect(
      getParticleOptions(getTheme("basic-dark"), { compact: false }),
    ).toBeNull();
  });

  it("configures falling snow for christmas", () => {
    const options = optionsFor("christmas", false);

    expect(options?.fullScreen?.enable).toBe(false);
    expect(options?.particles?.number?.value).toBe(55);
    expect(options?.particles?.move?.direction).toBe("bottom");
    expect(options?.particles?.color?.value).toContain("#FDE68A");
  });

  it("configures twinkling stars for space", () => {
    const options = optionsFor("space", false);

    expect(options?.particles?.number?.value).toBe(90);
    expect(options?.particles?.opacity?.animation?.enable).toBe(true);
    expect(options?.particles?.color?.value).toContain("#C4B5FD");
  });

  it("reduces the particle count on compact viewports", () => {
    expect(optionsFor("christmas", true)?.particles?.number?.value).toBe(32);
    expect(optionsFor("space", true)?.particles?.number?.value).toBe(50);
  });
});
