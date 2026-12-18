import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import BeachCardDecoration from "@/themes/beach/CardDecoration";
import BeachPreview from "@/themes/beach/Preview";
import BeachScene from "@/themes/beach/Scene";
import { BEACH_PREVIEW_CARD } from "@/themes/beach/palette";
import ui from "@/themes/beach/ui";
import { resolveThemeColors } from "@/themes/themeTokens";

const light = resolveThemeColors("beach", undefined, "light");
const dark = resolveThemeColors("beach", undefined, "dark");

describe("beach components", () => {
  it("keeps the animated scene SSR-safe behind the hydrated canvas", () => {
    const markup = renderToStaticMarkup(
      <BeachScene
        colors={light}
        compact={false}
        contained={false}
        mode="light"
        themeId="beach"
      />,
    );

    expect(markup).toContain("beach-canvas");
    expect(markup).not.toContain("beach-fallback");
  });

  it("renders the static light preview without a canvas", () => {
    const markup = renderToStaticMarkup(
      <BeachPreview colors={light} mode="light" themeId="beach" />,
    );

    expect(markup).not.toContain("<canvas");
    expect(markup).toContain("linear-gradient");
    expect(markup).toContain("#5BCBC3");
    expect(markup).not.toContain("#2F8C92");
    expect(markup).toContain(BEACH_PREVIEW_CARD.light.surface);
    expect(markup).not.toContain(BEACH_PREVIEW_CARD.dark.surface);
    expect(markup.match(/<svg/g)?.length ?? 0).toBeGreaterThan(0);
  });

  it("renders a distinct dark preview", () => {
    const lightMarkup = renderToStaticMarkup(
      <BeachPreview colors={light} mode="light" themeId="beach" />,
    );
    const darkMarkup = renderToStaticMarkup(
      <BeachPreview colors={dark} mode="dark" themeId="beach" />,
    );

    expect(darkMarkup).not.toContain("<canvas");
    expect(darkMarkup).toContain("#2F8C92");
    expect(darkMarkup).not.toContain("#5BCBC3 0%");
    expect(darkMarkup).toContain(BEACH_PREVIEW_CARD.dark.surface);
    expect(darkMarkup).not.toContain(BEACH_PREVIEW_CARD.light.surface);
    expect(darkMarkup).not.toBe(lightMarkup);
  });

  it("renders one aria-hidden decoration layer with inline palm and ball svg", () => {
    for (let accentIndex = 0; accentIndex < 6; accentIndex += 1) {
      const markup = renderToStaticMarkup(
        <BeachCardDecoration
          accentIndex={accentIndex}
          colors={light}
          mode="light"
          themeId="beach"
        />,
      );

      expect(markup).toContain('aria-hidden="true"');
      expect(markup).toContain("beach-card-decoration");
      expect(markup).not.toContain("<img");
      expect(markup.match(/<svg/g)).toHaveLength(2);
      expect(markup).toContain("beach-card-decoration-palm");
      expect(markup).toContain("beach-card-decoration-ball");
    }
  });

  it("cycles deterministically through three compositions", () => {
    const render = (accentIndex: number) =>
      renderToStaticMarkup(
        <BeachCardDecoration
          accentIndex={accentIndex}
          colors={light}
          mode="light"
          themeId="beach"
        />,
      );

    expect(render(0)).toBe(render(3));
    expect(render(1)).toBe(render(4));
    expect(render(2)).toBe(render(5));
    expect(render(0)).not.toBe(render(1));
    expect(render(1)).not.toBe(render(2));
    expect(render(0)).not.toBe(render(2));
  });

  it("wires Scene, Preview and CardDecoration in the theme UI", () => {
    expect(typeof ui.Scene).toBe("function");
    expect(typeof ui.Preview).toBe("function");
    expect(typeof ui.CardDecoration).toBe("function");
  });
});
