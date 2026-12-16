import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import WidgetCatalogList from "@/features/home/components/WidgetCatalogList";
import Providers from "@/shared/components/Providers";

function render(locale: "en" | "fr" = "en"): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <WidgetCatalogList onSelect={vi.fn()} />
    </Providers>,
  );
}

describe("WidgetCatalogList", () => {
  it("shows the essentials widgets and the category entries by default", () => {
    const markup = render();

    expect(markup).toContain("Essentials");
    expect(markup).toContain("Text");
    expect(markup).toContain("Link");
    expect(markup).toContain("Categories");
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
    ]) {
      expect(markup).not.toContain(label);
    }
  });
});
