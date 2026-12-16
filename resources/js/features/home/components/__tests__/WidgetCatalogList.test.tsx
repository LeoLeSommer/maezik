import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import WidgetCatalogList from "@/features/home/components/WidgetCatalogList";
import Providers from "@/shared/components/Providers";

function render({
  disabled = false,
  locale = "en",
}: {
  disabled?: boolean;
  locale?: "en" | "fr";
} = {}): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <WidgetCatalogList disabled={disabled} onSelect={vi.fn()} />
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
});
