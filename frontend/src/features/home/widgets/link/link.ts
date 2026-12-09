import type { LinkWidgetData } from "@/features/home/widgets/link/types";

const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:/i;
const HOST_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i;
const ORIGIN_PATTERN = /^https?:\/\/[^/?#]+/i;

export function normalizeLinkUrl(input: string): string {
  const trimmed = input.trim();

  if (trimmed === "" || SCHEME_PATTERN.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

export function getLinkHost(url: string): string {
  const match = HOST_PATTERN.exec(normalizeLinkUrl(url));

  return match ? match[1].replace(/^www\./i, "") : "";
}

export function getFaviconUrl(url: string): string {
  const host = getLinkHost(url);

  if (host === "") {
    return "";
  }

  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
}

export function getSiteIconUrl(url: string): string {
  const match = ORIGIN_PATTERN.exec(normalizeLinkUrl(url));

  return match ? `${match[0]}/favicon.ico` : "";
}

export function getLinkLabel(widget: LinkWidgetData): string {
  const label = widget.label.trim();

  if (label !== "") {
    return label;
  }

  return getLinkHost(widget.url) || normalizeLinkUrl(widget.url);
}

export function getLinkMonogram(widget: LinkWidgetData): string {
  const first = Array.from(getLinkLabel(widget))[0];

  return first ? first.toUpperCase() : "↗";
}
