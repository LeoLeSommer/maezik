import type { AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const pageState = vi.hoisted(() => ({ premium: false }));

vi.mock("@inertiajs/react", () => ({
  Link: ({
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props} />
  ),
  usePage: () => ({
    props: {
      auth: { user: null },
      mediaBaseUrl: "",
      premium: pageState.premium,
    },
  }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

const themeState = vi.hoisted(() => ({
  wallpaper: null as string | null,
  previewWallpaper: null as string | null,
}));

vi.mock("@/shared/hooks/useTheme", async () => {
  const { getTheme } = await import("@/themes/themeTokens");

  return {
    default: () => ({
      themeId: "basic",
      theme: getTheme("basic"),
      mode: "light",
      preferredMode: "light",
      tintId: "sage",
      tint: undefined,
      hue: undefined,
      tintHue: undefined,
      colors: {},
      wallpaper: themeState.previewWallpaper ?? themeState.wallpaper,
      previewThemeId: null,
      previewWallpaper: themeState.previewWallpaper,
      isPreviewing: themeState.previewWallpaper !== null,
      setThemeId: vi.fn(),
      setMode: vi.fn(),
      setTint: vi.fn(),
      setTintHue: vi.fn(),
      setWallpaper: vi.fn(),
      previewTheme: vi.fn(),
      previewWallpaperFile: vi.fn(),
      clearWallpaperPreview: vi.fn(),
      clearPreview: vi.fn(),
    }),
  };
});

import WallpaperPicker from "@/features/home/components/WallpaperPicker";
import Providers from "@/shared/components/Providers";

function render(locale: "en" | "fr" = "en"): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <WallpaperPicker />
    </Providers>,
  );
}

function removeButton(markup: string): string {
  const start = markup.indexOf("Remove</button>");
  expect(start).toBeGreaterThan(-1);

  const open = markup.lastIndexOf("<button", start);

  return markup.slice(open, markup.indexOf(">", open) + 1);
}

describe("WallpaperPicker", () => {
  it("hides the remove button for free owners when nothing is previewed", () => {
    pageState.premium = false;
    themeState.wallpaper = null;
    themeState.previewWallpaper = null;

    const markup = render();

    expect(markup).toContain("Choose an image");
    expect(markup).not.toContain("Remove</button>");
    expect(markup).not.toMatch(/<button[^>]*\sdisabled=""/);
  });

  it("shows the remove button while a free owner previews a custom wallpaper", () => {
    pageState.premium = false;
    themeState.wallpaper = null;
    themeState.previewWallpaper = "blob:http://localhost/preview";

    const markup = render();

    expect(markup).toContain("url(blob:http://localhost/preview)");
    expect(markup).toContain("Remove</button>");
    expect(removeButton(markup)).not.toMatch(/\sdisabled=""/);
  });

  it("localizes the preview remove button in French", () => {
    pageState.premium = false;
    themeState.wallpaper = null;
    themeState.previewWallpaper = "blob:http://localhost/preview";

    const markup = render("fr");

    expect(markup).toContain("Retirer</button>");
  });

  it("keeps the remove button disabled for premium owners without a wallpaper", () => {
    pageState.premium = true;
    themeState.wallpaper = null;
    themeState.previewWallpaper = null;

    const markup = render();

    expect(markup).toContain("Remove</button>");
    expect(removeButton(markup)).toMatch(/\sdisabled=""/);
  });

  it("enables removal for premium owners with a stored wallpaper", () => {
    pageState.premium = true;
    themeState.wallpaper = "media:bg.jpg";
    themeState.previewWallpaper = null;

    const markup = render();

    expect(markup).toContain("Remove</button>");
    expect(removeButton(markup)).not.toMatch(/\sdisabled=""/);
  });
});
