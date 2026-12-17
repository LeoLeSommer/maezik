import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import Providers from "@/shared/components/Providers";
import ThemePickerCard from "@/shared/components/theme/ThemePickerCard";
import { getTheme } from "@/themes/themeTokens";

function renderCard(
  themeId: "basic" | "pop-punk",
  {
    locked = false,
    selected = false,
    locale = "en",
  }: { locked?: boolean; selected?: boolean; locale?: "en" | "fr" } = {},
): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <ThemePickerCard
        hue={undefined}
        locked={locked}
        mode="dark"
        onPress={vi.fn()}
        selected={selected}
        theme={getTheme(themeId)}
        tintId={undefined}
      />
    </Providers>,
  );
}

describe("ThemePickerCard", () => {
  it("renders a locked premium theme as a button with its badge", () => {
    const markup = renderCard("pop-punk", { locked: true });

    expect(markup).toContain('<button aria-label="Pop-punk"');
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).toContain("lucide-lock");
    expect(markup).toContain("Premium");
    expect(markup).not.toContain('href="/premium"');
    expect(markup).not.toContain("<a ");
  });

  it("shows a check state on a previewed locked theme", () => {
    const markup = renderCard("pop-punk", { locked: true, selected: true });

    expect(markup).toContain('<button aria-label="Pop-punk"');
    expect(markup).toContain('aria-pressed="true"');
    expect(markup).toContain("lucide-check");
    expect(markup).toContain("lucide-lock");
    expect(markup).toContain("Premium");
    expect(markup).not.toContain('href="/premium"');
  });

  it("renders a free theme as an unlocked button without premium markers", () => {
    const markup = renderCard("basic");

    expect(markup).toContain('<button aria-label="Basic"');
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).not.toContain('href="/premium"');
    expect(markup).not.toContain("lucide-lock");
    expect(markup).not.toContain("Premium");
  });

  it("localizes the locked badge", () => {
    const markup = renderCard("pop-punk", { locked: true, locale: "fr" });

    expect(markup).toContain('aria-label="Pop-punk"');
    expect(markup).toContain("Premium");
  });
});
