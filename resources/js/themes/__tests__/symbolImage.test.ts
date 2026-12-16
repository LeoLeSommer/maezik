import { createElement } from "react";

import { symbolImageUrl } from "@/themes/kit/symbolImage";

function decode(url: string): string {
  return decodeURIComponent(url.slice(url.indexOf(",") + 1));
}

describe("symbolImageUrl", () => {
  it("serializes a glyph as an svg data uri carrying the xml namespace", () => {
    const glyph = createElement("svg", { viewBox: "0 0 48 48" });
    const url = symbolImageUrl("test:glyph", glyph);

    expect(url).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(decode(url)).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(symbolImageUrl("test:glyph", glyph)).toBe(url);
  });

  it("does not duplicate the xml namespace already present on the glyph", () => {
    const glyph = createElement("svg", {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 48 48",
    });
    const markup = decode(symbolImageUrl("test:namespaced", glyph));

    expect(markup.match(/xmlns=/g)).toHaveLength(1);
  });
});
