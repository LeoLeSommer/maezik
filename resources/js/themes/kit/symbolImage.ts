import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

const cache = new Map<string, string>();

/**
 * Serializes an inline SVG glyph into a data URI so the scene can animate it as
 * a decoded image texture instead of re-rasterizing vector nodes every frame.
 */
export function symbolImageUrl(key: string, glyph: ReactElement): string {
  const cached = cache.get(key);

  if (cached) {
    return cached;
  }

  const markup = renderToStaticMarkup(glyph);
  const standalone = markup.includes(`xmlns="${SVG_NAMESPACE}"`)
    ? markup
    : markup.replace("<svg ", `<svg xmlns="${SVG_NAMESPACE}" `);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(standalone)}`;

  cache.set(key, url);

  return url;
}
