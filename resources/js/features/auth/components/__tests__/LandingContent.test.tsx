import type { AnchorHTMLAttributes, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@inertiajs/react", () => ({
  Link: ({
    children,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) => (
    <a {...props}>{children}</a>
  ),
}));

import LandingContent, {
  type ShowcasePage,
} from "@/features/auth/components/LandingContent";
import I18nProvider from "@/shared/components/I18nProvider";

const showcase: ShowcasePage[] = [
  { slug: "alice", name: "Alice", description: "Links and music" },
  { slug: "bob", name: "Bob", description: "" },
];

function render(
  options: {
    locale?: "en" | "fr";
    dashboardHref?: string | null;
    hasPage?: boolean;
    showcase?: ShowcasePage[];
  } = {},
) {
  const {
    locale = "en",
    dashboardHref = null,
    hasPage = false,
    showcase: pages = [],
  } = options;

  return renderToStaticMarkup(
    <I18nProvider locale={locale}>
      <LandingContent
        dashboardHref={dashboardHref}
        hasPage={hasPage}
        showcase={pages}
      />
    </I18nProvider>,
  );
}

describe("LandingContent CTA", () => {
  it("invites guests to create their page", () => {
    const markup = render({ locale: "en" });

    expect(markup).toContain('href="/login"');
    expect(markup).toContain("Create my page");
    expect(markup).toContain('href="/premium"');

    const french = render({ locale: "fr" });

    expect(french).toContain('href="/login"');
    expect(french).toContain("Créer ma page");
  });

  it("links signed-in owners to their page", () => {
    const markup = render({
      locale: "en",
      dashboardHref: "/alice",
      hasPage: true,
    });

    expect(markup).toContain('href="/alice"');
    expect(markup).toContain("My page");
    expect(markup).not.toContain("Create my page");

    const french = render({
      locale: "fr",
      dashboardHref: "/alice",
      hasPage: true,
    });

    expect(french).toContain('href="/alice"');
    expect(french).toContain("Ma page");
  });

  it("keeps the create label for signed-in visitors without a page", () => {
    const markup = render({
      locale: "en",
      dashboardHref: "/onboarding/slug",
      hasPage: false,
    });

    expect(markup).toContain('href="/onboarding/slug"');
    expect(markup).toContain("Create my page");
    expect(markup).not.toContain("My page");

    const french = render({
      locale: "fr",
      dashboardHref: "/onboarding/slug",
      hasPage: false,
    });

    expect(french).toContain('href="/onboarding/slug"');
    expect(french).toContain("Créer ma page");
  });
});

describe("LandingContent steps", () => {
  it("describes the three steps in both locales", () => {
    const markup = render({ locale: "en" });

    expect(markup).toContain("Pick your address");
    expect(markup).toContain(
      "Choose an address that feels like you: it is the link you will share.",
    );
    expect(markup).toContain("Build your grid");
    expect(markup).toContain(
      "Text, links, images, video, music: add widgets and pick a theme.",
    );
    expect(markup).toContain("Share it");
    expect(markup).toContain(
      "Send your link: visitors see your page on phone and desktop.",
    );

    const french = render({ locale: "fr" });

    expect(french).toContain("Choisissez votre adresse");
    expect(french).toContain(
      "Choisissez une adresse qui vous ressemble : c&#x27;est le lien que vous partagerez.",
    );
    expect(french).toContain("Composez votre grille");
    expect(french).toContain(
      "Texte, liens, images, vidéos, musique : ajoutez des widgets et choisissez votre thème.",
    );
    expect(french).toContain("Partagez-la");
    expect(french).toContain(
      "Envoyez votre lien : vos visiteurs découvrent votre page, sur mobile comme sur ordinateur.",
    );
  });
});

describe("LandingContent showcase", () => {
  it("lists the showcase pages as cards", () => {
    const markup = render({ locale: "en", showcase });

    expect(markup).toContain("Pages made with Tilink");
    expect(markup).toContain('href="/alice"');
    expect(markup).toContain("Alice");
    expect(markup).toContain("Links and music");
    expect(markup).toContain('href="/bob"');
    expect(markup).toContain("Bob");

    const french = render({ locale: "fr", showcase });

    expect(french).toContain("Des pages faites avec Tilink");
  });

  it("hides the showcase section when there are no pages", () => {
    const markup = render({ locale: "en" });

    expect(markup).not.toContain("Pages made with Tilink");

    const french = render({ locale: "fr" });

    expect(french).not.toContain("Des pages faites avec Tilink");
  });
});
