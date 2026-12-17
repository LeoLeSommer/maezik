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

import PremiumContent, {
  type PremiumContentProps,
} from "@/features/premium/components/PremiumContent";
import type { SupportedLanguage } from "@/i18n";
import I18nProvider from "@/shared/components/I18nProvider";

const periodEnd = "2026-12-31T12:00:00Z";

function renderPremium(
  props: Partial<PremiumContentProps> = {},
  locale: SupportedLanguage = "fr",
): string {
  return renderToStaticMarkup(
    <I18nProvider locale={locale}>
      <PremiumContent
        account={null}
        locale={locale}
        premium={false}
        signedIn={false}
        {...props}
      />
    </I18nProvider>,
  );
}

function decoded(markup: string): string {
  return markup
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");
}

function buttons(markup: string): string[] {
  return markup.match(/<button[^>]*>/g) ?? [];
}

function disabledButtons(markup: string): string[] {
  return buttons(markup).filter((tag) =>
    /\sdisabled(?=[\s>]|=)/.test(tag.replace(/\sclass="[^"]*"/, "")),
  );
}

describe("PremiumContent", () => {
  it("shows both offers, the trial and founder notes and disabled buttons to guests", () => {
    const markup = renderPremium();
    const text = decoded(markup);

    expect(text).toContain("6 €/mois");
    expect(text).toContain("54 €/an");
    expect(text).toContain("−25 %");
    expect(text).toContain("4,50 €/mois");
    expect(
      text.match(/14 jours d'essai gratuit, carte bancaire requise/g),
    ).toHaveLength(2);
    expect(text).toContain("50 artistes fondatrices");
    expect(text).toContain("FONDATEUR");
    expect(text).toContain("Essayer 14 jours — 6 €/mois");
    expect(text).toContain("Essayer 14 jours — 54 €/an");

    expect(buttons(markup)).toHaveLength(2);
    expect(disabledButtons(markup)).toHaveLength(2);

    expect(markup).toContain('href="/login"');
    expect(text).toContain("Connecte-toi pour continuer");

    expect(text).toContain("Thèmes pop-punk, hippie, stripes et cracks");
    expect(text).toContain("Fonds d'écran");
    expect(text).toContain("Vidéo uploadée");
    expect(text).toContain("Galerie jusqu'à 24 photos");
    expect(text).toContain("Statistiques (vues, clics, provenance, pays)");
    expect(text).toContain("Badge « Fait avec Tilink » retiré");
    expect(text).not.toContain("Gérer mon abonnement");
  });

  it("renders the English copy when the locale is en", () => {
    const markup = renderPremium({}, "en");
    const text = decoded(markup);

    expect(text).toContain("€6/month");
    expect(text).toContain("€54/year");
    expect(text).toContain("Start 14-day trial — €6/month");
    expect(text).toContain("14-day free trial, credit card required");
    expect(text).toContain("FONDATEUR");
    expect(markup).toContain('href="/login"');
  });

  it("enables the offer buttons for signed-in free users", () => {
    const markup = renderPremium({ signedIn: true });

    expect(buttons(markup)).toHaveLength(2);
    expect(disabledButtons(markup)).toHaveLength(0);
    expect(markup).not.toContain('href="/login"');
  });

  it("shows the status card and the portal button instead of the offers when subscribed", () => {
    const markup = renderPremium({
      account: {
        status: "active",
        interval: "monthly",
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
      },
      premium: true,
      signedIn: true,
    });
    const text = decoded(markup);

    expect(text).toContain("Premium actif");
    expect(text).toContain("Gérer mon abonnement");
    expect(buttons(markup)).toHaveLength(1);
    expect(disabledButtons(markup)).toHaveLength(0);
    expect(text).not.toContain("Essayer 14 jours");
    expect(text).not.toContain("6 €/mois");
    expect(text).not.toContain("FONDATEUR");
  });

  it("formats the trial and cancellation dates with the page locale", () => {
    const trialing = renderPremium({
      account: {
        status: "trialing",
        interval: "monthly",
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
      },
      premium: true,
      signedIn: true,
    });
    expect(decoded(trialing)).toContain(
      "Essai gratuit jusqu'au 31 décembre 2026",
    );

    const ending = renderPremium({
      account: {
        status: "active",
        interval: "annual",
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: true,
      },
      premium: true,
      signedIn: true,
    });
    expect(decoded(ending)).toContain("Se termine le 31 décembre 2026");

    const english = renderPremium(
      {
        account: {
          status: "trialing",
          interval: "monthly",
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: false,
        },
        premium: true,
        signedIn: true,
      },
      "en",
    );
    expect(decoded(english)).toContain("Free trial until December 31, 2026");
  });

  it("treats the shared premium flag as subscribed even without account details", () => {
    const markup = renderPremium({ premium: true, signedIn: true });
    const text = decoded(markup);

    expect(text).toContain("Premium actif");
    expect(text).toContain("Gérer mon abonnement");
    expect(text).not.toContain("Essayer 14 jours");
  });
});
