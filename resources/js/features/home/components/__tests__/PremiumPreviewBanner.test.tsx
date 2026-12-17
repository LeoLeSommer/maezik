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

import PremiumPreviewBanner from "@/features/home/components/PremiumPreviewBanner";
import Providers from "@/shared/components/Providers";

function renderBanner(active: boolean, locale: "en" | "fr" = "en"): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <PremiumPreviewBanner active={active} />
    </Providers>,
  );
}

describe("PremiumPreviewBanner", () => {
  it("shows the preview label, hint and monthly unlock CTA linking to premium", () => {
    const markup = renderBanner(true);

    expect(markup).toContain('class="premium-preview-banner"');
    expect(markup).toContain("premium-preview-banner-card");
    expect(markup).toContain("lucide-sparkles");
    expect(markup).toContain("Premium preview — not saved");
    expect(markup).toContain("Your public page stays on the free theme");
    expect(markup).toContain('href="/premium"');
    expect(markup).toContain("Unlock — €6/month");
  });

  it("localizes the preview label, hint and unlock CTA", () => {
    const markup = renderBanner(true, "fr");

    expect(markup).toContain("Aperçu Premium — non enregistré");
    expect(markup).toContain("La page publique reste en thème gratuit");
    expect(markup).toContain("Débloquer — 6 €/mois");
  });

  it("renders nothing without an active preview", () => {
    expect(renderBanner(false)).toBe("");
  });
});
