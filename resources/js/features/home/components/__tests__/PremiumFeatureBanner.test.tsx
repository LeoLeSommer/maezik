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

import PremiumFeatureBanner from "@/features/home/components/PremiumFeatureBanner";
import Providers from "@/shared/components/Providers";

function renderBanner(active: boolean, locale: "en" | "fr" = "en"): string {
  return renderToStaticMarkup(
    <Providers locale={locale}>
      <PremiumFeatureBanner active={active} />
    </Providers>,
  );
}

describe("PremiumFeatureBanner", () => {
  it("shows the generic premium title, hint and monthly CTA linking to premium", () => {
    const markup = renderBanner(true);

    expect(markup).toContain('class="premium-feature-banner"');
    expect(markup).toContain("premium-feature-banner-card");
    expect(markup).toContain("lucide-sparkles");
    expect(markup).toContain('role="status"');
    expect(markup).toContain("This widget is a Premium feature");
    expect(markup).toContain("Upgrade to Premium to add it to your page.");
    expect(markup).toContain('href="/premium"');
    expect(markup).toContain("Unlock — €6/month");
    expect(markup).not.toContain("Video");
  });

  it("localizes the premium title, hint and unlock CTA", () => {
    const markup = renderBanner(true, "fr");

    expect(markup).toContain("Ce widget est une fonctionnalité Premium");
    expect(markup).toContain(
      "Passez à Premium pour l&#x27;ajouter à votre page.",
    );
    expect(markup).toContain("Débloquer — 6 €/mois");
  });

  it("renders nothing without an explained locked widget", () => {
    expect(renderBanner(false)).toBe("");
  });
});
