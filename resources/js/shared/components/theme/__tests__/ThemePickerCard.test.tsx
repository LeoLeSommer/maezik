import type { AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@inertiajs/react", () => ({
  Link: ({
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props} />
  ),
}));

import Providers from "@/shared/components/Providers";
import ThemePickerCard from "@/shared/components/theme/ThemePickerCard";
import { getTheme } from "@/themes/themeTokens";

function renderCard(
  themeId: "basic" | "pop-punk",
  locked: boolean,
  locale: "en" | "fr" = "en",
): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <ThemePickerCard
        hue={undefined}
        locked={locked}
        mode="dark"
        onPress={vi.fn()}
        selected={false}
        theme={getTheme(themeId)}
        tintId={undefined}
      />
    </Providers>,
  );
}

describe("ThemePickerCard", () => {
  it("links a locked premium theme to the premium page with its badge", () => {
    const markup = renderCard("pop-punk", true);

    expect(markup).toContain('<a href="/premium" aria-label="Pop-punk"');
    expect(markup).toContain("lucide-lock");
    expect(markup).toContain("Premium");
    expect(markup).not.toContain('aria-pressed="false"');
    expect(markup).not.toContain('role="button"');
  });

  it("renders a free theme as an unlocked button", () => {
    const markup = renderCard("basic", false);

    expect(markup).toContain('<button aria-label="Basic"');
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).not.toContain('href="/premium"');
    expect(markup).not.toContain("lucide-lock");
    expect(markup).not.toContain("Premium");
  });

  it("localizes the locked badge", () => {
    const markup = renderCard("pop-punk", true, "fr");

    expect(markup).toContain('aria-label="Pop-punk"');
    expect(markup).toContain("Premium");
  });
});
