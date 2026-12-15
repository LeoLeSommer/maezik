import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const pageState: {
  user: { id: number; email: string; name: string } | null;
} = { user: null };

vi.mock("@inertiajs/react", () => ({
  usePage: () => ({ props: { auth: { user: pageState.user } } }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

import HomeGrid from "@/features/home/components/HomeGrid";
import Providers from "@/shared/components/Providers";
import PageDocumentProvider from "@/shared/page/PageDocumentProvider";
import type { PageDocument } from "@/shared/page/types";

const owner = { id: 1, email: "owner@example.com", name: "Owner" };
const visitor = { id: 2, email: "visitor@example.com", name: "Visitor" };

const pageDocument: PageDocument = {
  profile: { name: "Taylor", description: "A few words" },
  theme: { themeId: "basic", mode: "light", tints: {} },
  layouts: { mobile: [], desktop: [] },
  widgets: {},
};

function renderPage(ownerId: number | null): string {
  return renderToStaticMarkup(
    <PageDocumentProvider
      initialContent={pageDocument}
      initialRevision={1}
      slug="hello"
    >
      <Providers locale="en">
        <HomeGrid ownerId={ownerId} />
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

  it("keeps the edit affordances for the owner", () => {
    pageState.user = owner;
    const markup = renderPage(owner.id);

    expect(markup).toContain("Taylor");
    expect(markup).toContain(">Edit<");
    expect(markup).toContain("Add a widget");
  });
});
