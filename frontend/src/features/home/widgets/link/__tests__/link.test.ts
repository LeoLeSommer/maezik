import {
  getFaviconUrl,
  getLinkHost,
  getLinkLabel,
  getLinkMonogram,
  getSiteIconUrl,
  normalizeLinkUrl,
} from "@/features/home/widgets/link/link";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";

function link(partial: Partial<LinkWidgetData>): LinkWidgetData {
  return { type: "link", url: "", label: "", ...partial };
}

describe("normalizeLinkUrl", () => {
  it("trims surrounding whitespace", () => {
    expect(normalizeLinkUrl("  https://expo.dev  ")).toBe("https://expo.dev");
  });

  it("adds https when the scheme is missing", () => {
    expect(normalizeLinkUrl("docs.expo.dev")).toBe("https://docs.expo.dev");
  });

  it("keeps an explicit scheme", () => {
    expect(normalizeLinkUrl("http://expo.dev")).toBe("http://expo.dev");
    expect(normalizeLinkUrl("mailto:hello@expo.dev")).toBe(
      "mailto:hello@expo.dev",
    );
  });

  it("returns an empty string for blank input", () => {
    expect(normalizeLinkUrl("   ")).toBe("");
  });
});

describe("getLinkHost", () => {
  it("returns the host without www or path", () => {
    expect(getLinkHost("https://www.expo.dev/router/introduction")).toBe(
      "expo.dev",
    );
  });

  it("accepts a url without a scheme", () => {
    expect(getLinkHost("docs.expo.dev/router")).toBe("docs.expo.dev");
  });

  it("returns an empty string when there is no host", () => {
    expect(getLinkHost("mailto:hello@expo.dev")).toBe("");
    expect(getLinkHost("  ")).toBe("");
  });
});

describe("getFaviconUrl", () => {
  it("builds a high resolution favicon url from the host", () => {
    expect(getFaviconUrl("https://www.expo.dev/router")).toBe(
      "https://www.google.com/s2/favicons?domain=expo.dev&sz=128",
    );
  });

  it("returns an empty string when there is no host", () => {
    expect(getFaviconUrl("mailto:hello@expo.dev")).toBe("");
    expect(getFaviconUrl("")).toBe("");
  });
});

describe("getSiteIconUrl", () => {
  it("returns the site favicon url", () => {
    expect(getSiteIconUrl("docs.expo.dev/router")).toBe(
      "https://docs.expo.dev/favicon.ico",
    );
  });

  it("returns an empty string for non-http urls", () => {
    expect(getSiteIconUrl("mailto:hello@expo.dev")).toBe("");
  });
});

describe("getLinkLabel", () => {
  it("prefers the explicit label", () => {
    expect(
      getLinkLabel(link({ url: "https://expo.dev", label: " Documentation " })),
    ).toBe("Documentation");
  });

  it("falls back to the host", () => {
    expect(getLinkLabel(link({ url: "https://www.expo.dev/docs" }))).toBe(
      "expo.dev",
    );
  });

  it("falls back to the normalized url when there is no host", () => {
    expect(getLinkLabel(link({ url: "mailto:hello@expo.dev" }))).toBe(
      "mailto:hello@expo.dev",
    );
  });
});

describe("getLinkMonogram", () => {
  it("uppercases the first letter of the label", () => {
    expect(
      getLinkMonogram(
        link({ url: "https://expo.dev", label: "documentation" }),
      ),
    ).toBe("D");
  });

  it("returns an arrow when the link is empty", () => {
    expect(getLinkMonogram(link({}))).toBe("↗");
  });
});
