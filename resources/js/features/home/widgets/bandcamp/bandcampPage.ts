const PAGE_PROPERTIES_META_PATTERN =
  /<meta\b[^>]*\bname=["']bc-page-properties["'][^>]*>/i;
const CONTENT_ATTRIBUTE_PATTERN = /\bcontent=["']([^"']*)["']/i;
const ITEM_ID_PATTERN = /"item_id"\s*:\s*(\d+)/;

export function extractBandcampItemId(html: string): string {
  const metaTag = PAGE_PROPERTIES_META_PATTERN.exec(html)?.[0];

  if (metaTag) {
    const content = CONTENT_ATTRIBUTE_PATTERN.exec(metaTag)?.[1];

    if (content) {
      const decoded = decodeHtmlEntities(content);

      try {
        const parsed: unknown = JSON.parse(decoded);

        if (isRecord(parsed)) {
          const itemId = parsed.item_id;

          if (
            (typeof itemId === "number" && Number.isInteger(itemId)) ||
            (typeof itemId === "string" && /^\d+$/.test(itemId))
          ) {
            return String(itemId);
          }
        }
      } catch {
        // Fall through to the raw HTML scan below.
      }
    }
  }

  const fallback = ITEM_ID_PATTERN.exec(html);

  return fallback ? fallback[1] : "";
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#0*34;/g, '"')
    .replace(/&#x0*22;/gi, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&#x0*27;/gi, "'")
    .replace(/&amp;/g, "&");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
