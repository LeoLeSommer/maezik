import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@inertiajs/react", () => ({
  usePage: () => ({
    props: {
      auth: {
        user: { id: 1, email: "owner@example.com", name: "Owner" },
      },
      mediaBaseUrl: "",
    },
  }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

import SettingsPanel from "@/features/home/components/SettingsPanel";
import Providers from "@/shared/components/Providers";
import ThemeProvider from "@/shared/components/theme/ThemeProvider";
import PageDocumentProvider from "@/shared/page/PageDocumentProvider";
import type { PageDocument } from "@/shared/page/types";

const pageDocument: PageDocument = {
  profile: { name: "Taylor", description: "" },
  theme: { themeId: "basic", mode: "light", tints: {} },
  layouts: { mobile: [], desktop: [] },
  widgets: {},
};

function render(locale: "en" | "fr" = "en"): string {
  return renderToStaticMarkup(
    <PageDocumentProvider
      initialContent={pageDocument}
      initialRevision={1}
      slug="hello"
    >
      <Providers locale={locale}>
        <ThemeProvider>
          <SettingsPanel onOpenChange={vi.fn()} open toggleDisabled={false} />
        </ThemeProvider>
      </Providers>
    </PageDocumentProvider>,
  );
}

function scrollContainer(markup: string): string {
  const start = markup.search(/<div[^>]*overflow-y-auto/);
  expect(start).toBeGreaterThan(-1);

  const tagPattern = /<\/?div\b[^>]*>/g;
  tagPattern.lastIndex = start;
  let depth = 0;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(markup)) !== null) {
    if (match[0].startsWith("</")) {
      depth -= 1;
    } else if (!match[0].endsWith("/>")) {
      depth += 1;
    }

    if (depth === 0) {
      return markup.slice(start, tagPattern.lastIndex);
    }
  }

  throw new Error("Unclosed scroll container");
}

describe("SettingsPanel", () => {
  it("shows only the active theme in the panel until the gallery opens", () => {
    const markup = render();

    expect(markup).toContain('aria-label="Basic"');
    expect(markup).not.toContain('aria-label="Hippie"');
    expect(markup).not.toContain("Choose a theme");
  });

  it("renders the change-theme button with its localized label", () => {
    expect(render("en")).toContain('aria-label="Change theme"');
    expect(render("fr")).toContain('aria-label="Changer de thème"');
  });

  it("pins the account block in a footer outside the scroll container", () => {
    const markup = render();
    const footerStart = markup.indexOf("<footer");
    const footerEnd = markup.indexOf("</footer>");
    expect(footerStart).toBeGreaterThan(-1);
    expect(footerEnd).toBeGreaterThan(footerStart);

    const footer = markup.slice(footerStart, footerEnd);
    expect(footer).toContain("owner@example.com");
    expect(footer).toContain("Sign out");

    const scroll = scrollContainer(markup);
    expect(scroll).not.toContain("owner@example.com");
    expect(scroll).not.toContain("Sign out");
    expect(scroll.indexOf('aria-label="Basic"')).toBeGreaterThan(-1);
  });
});
