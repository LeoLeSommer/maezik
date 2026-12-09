import { getParticleOptions } from "@/shared/helpers/particleOptions";
import { getTheme } from "@/shared/helpers/themeTokens";

type TestOptions = {
  fullScreen?: { enable?: boolean };
  particles?: {
    number?: { value?: number };
    move?: { direction?: string };
    color?: { value?: string[] };
    opacity?: { animation?: { enable?: boolean } };
    shape?: { type?: string };
  };
};

function optionsFor(
  themeId: "christmas" | "space" | "punk" | "hippie",
  compact: boolean,
) {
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

  it("configures neon glitch particles for punk", () => {
    const options = optionsFor("punk", false);

    expect(options?.particles?.number?.value).toBe(46);
    expect(options?.particles?.shape?.type).toBe("square");
    expect(options?.particles?.color?.value).toContain("#FF2E88");
  });

  it("configures drifting petals for hippie", () => {
    const options = optionsFor("hippie", false);

    expect(options?.particles?.number?.value).toBe(30);
    expect(options?.particles?.move?.direction).toBe("top");
    expect(options?.particles?.color?.value).toContain("#F4A259");
  });

  it("reduces the particle count on compact viewports", () => {
    expect(optionsFor("christmas", true)?.particles?.number?.value).toBe(32);
    expect(optionsFor("space", true)?.particles?.number?.value).toBe(50);
    expect(optionsFor("punk", true)?.particles?.number?.value).toBe(26);
    expect(optionsFor("hippie", true)?.particles?.number?.value).toBe(18);
  });
});
