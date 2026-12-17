import type { AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pageState: {
  user: { id: number; email: string; name: string } | null;
} = { user: null };

vi.mock("@inertiajs/react", () => ({
  Link: ({
    href,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props} />
  ),
  usePage: () => ({ props: { auth: { user: pageState.user } } }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

import HomeGrid from "@/features/home/components/HomeGrid";
import Providers from "@/shared/components/Providers";
import ThemeProvider from "@/shared/components/theme/ThemeProvider";
import PageDocumentProvider from "@/shared/page/PageDocumentProvider";
import type { PageDocument } from "@/shared/page/types";

const owner = { id: 1, email: "owner@example.com", name: "Owner" };
const visitor = { id: 2, email: "visitor@example.com", name: "Visitor" };

const pageDocument: PageDocument = {
  profile: { name: "Taylor", description: "A few words" },
  theme: { themeId: "basic", mode: "light" },
  layouts: { mobile: [], desktop: [] },
  widgets: {},
};

function renderPage(ownerId: number | null, onboarding = false): string {
  return renderToStaticMarkup(
    <PageDocumentProvider
      initialContent={pageDocument}
      initialRevision={1}
      slug="hello"
    >
      <Providers locale="en">
        <ThemeProvider>
          <HomeGrid onboarding={onboarding} ownerId={ownerId} />
        </ThemeProvider>
      </Providers>
    </PageDocumentProvider>,
  );
}

function expectReadOnly(markup: string) {
  expect(markup).toContain("Taylor");
  expect(markup).not.toContain(">Edit<");
  expect(markup).not.toContain("Add a widget");
  expect(markup).not.toContain("settings-panel");
}

describe("HomeGrid page ownership", () => {
  beforeEach(() => {
    pageState.user = null;
  });

  it("renders no edit affordances for a guest", () => {
    expectReadOnly(renderPage(owner.id));
  });

  it("renders no edit affordances for a signed-in non-owner", () => {
    pageState.user = visitor;

    expectReadOnly(renderPage(owner.id));
  });

  it("renders no edit affordances for everyone on an orphan page", () => {
    pageState.user = owner;

    expectReadOnly(renderPage(null));
  });

  it("opens edit mode by default for the owner", () => {
    pageState.user = owner;
    const markup = renderPage(owner.id);

    expect(markup).toContain("Taylor");
    expect(markup).toContain(">Done<");
    expect(markup).not.toContain(">Edit<");
    expect(markup).toContain("Add a widget");
    expect(markup).toContain("settings-panel");
  });
});

describe("HomeGrid onboarding", () => {
  beforeEach(() => {
    pageState.user = null;
  });

  it("shows the tutorial in place of the ProfileCard for the owner", () => {
    pageState.user = owner;
    const markup = renderPage(owner.id, true);

    expect(markup).toContain('data-onboarding="add-widget"');
    expect(markup).not.toContain("Taylor");
    expect(markup).not.toContain(">Edit<");
    expect(markup).not.toContain("settings-panel");
  });

  it("does not show the tutorial to guests or non-owners", () => {
    const guestMarkup = renderPage(owner.id, true);
    pageState.user = visitor;
    const visitorMarkup = renderPage(owner.id, true);

    for (const markup of [guestMarkup, visitorMarkup]) {
      expect(markup).not.toContain('data-onboarding="add-widget"');
      expect(markup).toContain("Taylor");
    }
  });

  it("shows the real ProfileCard once onboarding is complete", () => {
    pageState.user = owner;
    const markup = renderPage(owner.id, false);

    expect(markup).not.toContain('data-onboarding="add-widget"');
    expect(markup).toContain("Taylor");
    expect(markup).toContain(">Done<");
  });
});
