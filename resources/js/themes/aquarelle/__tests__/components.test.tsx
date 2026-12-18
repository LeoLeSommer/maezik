import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import AquarellePreview from "@/themes/aquarelle/Preview";
import AquarelleScene from "@/themes/aquarelle/Scene";
import { GLASS } from "@/themes/aquarelle/palette";
import { resolveThemeColors } from "@/themes/themeTokens";

const light = resolveThemeColors("aquarelle", "plum", "light");
const dark = resolveThemeColors("aquarelle", "plum", "dark");

describe("aquarelle components", () => {
  it("renders the static picker preview with paper, washes and a glass card", () => {
    const markup = renderToStaticMarkup(
      <AquarellePreview
        colors={light}
        mode="light"
        themeId="aquarelle"
        tintId="plum"
      />,
    );

    expect(markup).not.toContain("<canvas");
    expect(markup).toContain("radial-gradient");
    expect(markup).toContain(light.background);
    expect(markup).toContain(GLASS.light.surface);
    expect(markup).toContain(GLASS.light.edge);
  });

  it("uses the dark glass card in dark mode", () => {
    const markup = renderToStaticMarkup(
      <AquarellePreview
        colors={dark}
        mode="dark"
        themeId="aquarelle"
        tintId="plum"
      />,
    );

    expect(markup).toContain(GLASS.dark.surface);
    expect(markup).toContain(GLASS.dark.edge);
    expect(markup).not.toContain(GLASS.light.surface);
  });

  it("keeps the watercolour scene SSR-safe behind the hydrated canvas", () => {
    const markup = renderToStaticMarkup(
      <AquarelleScene
        colors={light}
        compact={false}
        contained={false}
        mode="light"
        themeId="aquarelle"
      />,
    );

    expect(markup).toContain("aquarelle-canvas");
    expect(markup).not.toContain("aquarelle-fallback");
  });
});
