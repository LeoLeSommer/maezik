import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@inertiajs/react", () => ({
  usePage: () => ({
    props: {
      auth: { user: null },
      mediaBaseUrl: "",
      locale: "en",
    },
  }),
  router: { post: vi.fn(), visit: vi.fn(), reload: vi.fn() },
}));

import Providers from "@/shared/components/Providers";
import ThemeProvider from "@/shared/components/theme/ThemeProvider";
import PageDocumentProvider from "@/shared/page/PageDocumentProvider";
import type { PageDocument } from "@/shared/page/types";
import { resolveThemeColors } from "@/themes/themeTokens";

function renderTheme(theme: PageDocument["theme"]): string {
  const pageDocument: PageDocument = {
    profile: { name: "Taylor", description: "" },
    theme,
    layouts: { mobile: [], desktop: [] },
    widgets: {},
  };

  return renderToStaticMarkup(
    <PageDocumentProvider
      initialContent={pageDocument}
      initialRevision={1}
      slug="hello"
    >
      <Providers locale="en">
        <ThemeProvider>
          <div>page</div>
        </ThemeProvider>
      </Providers>
    </PageDocumentProvider>,
  );
}

describe("ThemeProvider global tint", () => {
  it("applies a custom hue as inline CSS variables without data-tint", () => {
    const markup = renderTheme({
      themeId: "basic",
      mode: "light",
      tintHue: 210,
    });
    const expected = resolveThemeColors("basic", undefined, "light", 210);

    expect(markup).toContain(`--primary:${expected.primary}`);
    expect(markup).toContain("--ring:");
    expect(markup).not.toContain("data-tint");
  });

  it("keeps data-tint for preset tints", () => {
    const markup = renderTheme({
      themeId: "basic",
      mode: "light",
      tint: "ocean",
    });

    expect(markup).toContain('data-tint="ocean"');
    expect(markup).not.toContain("--primary:");
  });

  it("applies the global preset to another active theme", () => {
    const markup = renderTheme({
      themeId: "dots",
      mode: "light",
      tint: "rose",
    });

    expect(markup).toContain('data-theme="dots"');
    expect(markup).toContain('data-tint="rose"');
  });

  it("ignores the global tint on fixed-palette themes", () => {
    for (const theme of [
      {
        themeId: "pop-punk" as const,
        mode: "light" as const,
        tint: "rose" as const,
      },
      { themeId: "hippie" as const, mode: "dark" as const, tintHue: 210 },
      {
        themeId: "pool" as const,
        mode: "light" as const,
        tint: "rose" as const,
      },
      { themeId: "pool" as const, mode: "dark" as const, tintHue: 210 },
    ]) {
      const markup = renderTheme(theme);

      expect(markup).toContain(`data-theme="${theme.themeId}"`);
      expect(markup).not.toContain("data-tint");
      expect(markup).not.toContain("--primary:");
    }
  });
});
