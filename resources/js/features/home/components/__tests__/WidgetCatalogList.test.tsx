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

import WidgetCatalogList from "@/features/home/components/WidgetCatalogList";
import Providers from "@/shared/components/Providers";

function render({
  disabled = false,
  initialGroupId,
  locale = "en",
  premium = false,
}: {
  disabled?: boolean;
  initialGroupId?: string;
  locale?: "en" | "fr";
  premium?: boolean;
} = {}): string {
  pageState.premium = premium;

  return renderToStaticMarkup(
    <Providers locale={locale}>
      <WidgetCatalogList
        disabled={disabled}
        initialGroupId={initialGroupId}
        onSelect={vi.fn()}
      />
    </Providers>,
  );
}

describe("WidgetCatalogList", () => {
  it("shows the essentials widgets and the category entries by default", () => {
    const markup = render();

    expect(markup).not.toContain("Essentials");
    expect(markup).toContain("Text");
    expect(markup).toContain("Link");
    expect(markup).not.toContain("Categories");
    expect(markup).toContain("Images");
    expect(markup).toContain("Video");
    expect(markup).toContain("Music");
  });

  it("keeps widgets from collapsed categories out of the default view", () => {
    const markup = render();

    for (const label of [
      "Gallery",
      "YouTube",
      "Bandcamp",
      "Spotify",
      "Deezer",
      "Apple Music",
    ]) {
      expect(markup).not.toContain(label);
    }
  });

  it("disables every entry when disabled", () => {
    const markup = render({ disabled: true });

    expect(markup.match(/<button[^>]*\sdisabled(?:\s|=|>)/g)).toHaveLength(5);
  });

  it("locks the video entry for free owners with a link to Premium", () => {
    const markup = render({ initialGroupId: "video" });

    expect(markup).toContain("Video");
    expect(markup).toContain("YouTube");
    expect(markup).toContain('href="/premium"');
    expect(markup).toContain("lucide-lock");
    expect(markup).toContain("Premium");
  });

  it("leaves the video entry unlocked for premium owners", () => {
    const markup = render({ initialGroupId: "video", premium: true });

    expect(markup).toContain("Video");
    expect(markup).toContain("YouTube");
    expect(markup).not.toContain('href="/premium"');
    expect(markup).not.toContain("lucide-lock");
  });
});
