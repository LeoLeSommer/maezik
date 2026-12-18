import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PoolCardDecoration from "@/themes/pool/CardDecoration";
import PoolPreview from "@/themes/pool/Preview";
import PoolProfileDecoration from "@/themes/pool/ProfileDecoration";
import PoolScene from "@/themes/pool/Scene";
import {
  CARD_BUBBLE_COUNT,
  PREVIEW_BUBBLE_COUNT,
  PROFILE_BUBBLE_COUNT,
} from "@/themes/pool/bubbles";
import {
  POOL_ACCENTS,
  POOL_PREVIEW_CARD,
  poolPreviewBackdrop,
} from "@/themes/pool/palette";
import ui from "@/themes/pool/ui";
import { resolveThemeColors } from "@/themes/themeTokens";

const light = resolveThemeColors("pool", undefined, "light");
const dark = resolveThemeColors("pool", undefined, "dark");

function countBubbles(markup: string): number {
  return markup.match(/class="theme-pool-bubble"/g)?.length ?? 0;
}

describe("pool components", () => {
  it("keeps the caustic scene SSR-safe behind the hydrated canvas", () => {
    const markup = renderToStaticMarkup(
      <PoolScene
        colors={light}
        compact={false}
        contained={false}
        mode="light"
        themeId="pool"
      />,
    );

    expect(markup).toContain("pool-canvas");
    expect(markup).not.toContain("pool-fallback");
    expect(markup).not.toContain("radial-gradient");
  });

  it("renders the static light preview with gradients, bubbles and no canvas", () => {
    const markup = renderToStaticMarkup(
      <PoolPreview colors={light} mode="light" themeId="pool" />,
    );

    expect(markup).not.toContain("<canvas");
    expect(markup.toLowerCase()).toContain(
      poolPreviewBackdrop("light").toLowerCase(),
    );
    expect(markup).toContain("radial-gradient");
    expect(markup.toLowerCase()).toContain(
      POOL_PREVIEW_CARD.light.surface.toLowerCase(),
    );
    expect(markup.toLowerCase()).not.toContain(
      POOL_PREVIEW_CARD.dark.surface.toLowerCase(),
    );
    expect(markup.toLowerCase()).toContain(POOL_ACCENTS.light[0].toLowerCase());
    expect(countBubbles(markup)).toBe(PREVIEW_BUBBLE_COUNT);
  });

  it("renders the static dark preview with its own palette", () => {
    const markup = renderToStaticMarkup(
      <PoolPreview colors={dark} mode="dark" themeId="pool" />,
    );

    expect(markup).not.toContain("<canvas");
    expect(markup).toContain("radial-gradient");
    expect(markup.toLowerCase()).toContain(
      POOL_PREVIEW_CARD.dark.surface.toLowerCase(),
    );
    expect(markup.toLowerCase()).not.toContain(
      POOL_PREVIEW_CARD.light.surface.toLowerCase(),
    );
    expect(markup.toLowerCase()).toContain(POOL_ACCENTS.dark[0].toLowerCase());
    expect(countBubbles(markup)).toBe(PREVIEW_BUBBLE_COUNT);
  });

  it("renders seven deterministic bubbles per card decoration", () => {
    const first = renderToStaticMarkup(
      <PoolCardDecoration
        accentIndex={0}
        colors={light}
        mode="light"
        themeId="pool"
      />,
    );
    const again = renderToStaticMarkup(
      <PoolCardDecoration
        accentIndex={0}
        colors={light}
        mode="light"
        themeId="pool"
      />,
    );
    const other = renderToStaticMarkup(
      <PoolCardDecoration
        accentIndex={1}
        colors={light}
        mode="light"
        themeId="pool"
      />,
    );

    expect(countBubbles(first)).toBe(CARD_BUBBLE_COUNT);
    expect(first).toBe(again);
    expect(other).not.toBe(first);
    expect(first).toContain("theme-pool-bubbles");
    expect(first).toContain("--pool-bubble-drift");
    expect(first).toContain("--pool-bubble-opacity");
  });

  it("renders five bubbles in the profile decoration", () => {
    const markup = renderToStaticMarkup(<PoolProfileDecoration />);

    expect(countBubbles(markup)).toBe(PROFILE_BUBBLE_COUNT);
    expect(markup).toContain("theme-pool-bubbles");
  });

  it("wires Scene, Preview and both decorations in the theme UI", () => {
    expect(typeof ui.Scene).toBe("function");
    expect(typeof ui.Preview).toBe("function");
    expect(typeof ui.CardDecoration).toBe("function");
    expect(typeof ui.ProfileDecoration).toBe("function");
  });
});
