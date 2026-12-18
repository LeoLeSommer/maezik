import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@inertiajs/react", () => ({
  Link: () => null,
  useForm: (data: Record<string, unknown>) => ({
    data,
    setData: vi.fn(),
    post: vi.fn(),
    processing: false,
    errors: {},
  }),
  usePage: () => ({
    props: { auth: { user: null }, mediaBaseUrl: "", locale: "en" },
  }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

import Show from "@/pages/Pages/Show";
import type { PageDocument } from "@/shared/page/types";

const document: PageDocument = {
  profile: { name: "Taylor", description: "" },
  theme: { themeId: "basic", mode: "light" },
  layouts: { mobile: [], desktop: [] },
  widgets: {},
};

function renderShow(branded: boolean, locale: "en" | "fr" = "en"): string {
  return renderToStaticMarkup(
    <Show
      branded={branded}
      content={document}
      edited={false}
      locale={locale}
      onboarding={false}
      ownerId={null}
      pageUrl="https://tilink.test/hello"
      revision={1}
      slug="hello"
    />,
  );
}

describe("Made with Tilink badge", () => {
  it("renders two neutral footer links with the English labels when branded", () => {
    const markup = renderShow(true);

    expect(markup).toContain('href="/"');
    expect(markup).toContain('href="/login"');
    expect(markup).toContain("chrome-neutral");
    expect(markup).toContain("Made with Tilink");
    expect(markup).toContain("Create yours");
    expect(markup).not.toContain("Fait avec Tilink");
  });

  it("localizes the labels in French", () => {
    const markup = renderShow(true, "fr");

    expect(markup).toContain("Fait avec Tilink");
    expect(markup).toContain("Créer la mienne");
  });

  it("renders nothing when not branded", () => {
    const markup = renderShow(false);

    expect(markup).not.toContain('href="/"');
    expect(markup).not.toContain('href="/login"');
    expect(markup).not.toContain("Made with Tilink");
    expect(markup).not.toContain("Create yours");
  });
});
