import type { CardSize } from "@/features/home/helpers/gridLayout";
import { extractBandcampItemId } from "@/features/home/widgets/bandcamp/bandcampPage";
import type {
  BandcampItemType,
  BandcampWidgetData,
} from "@/features/home/widgets/bandcamp/types";

const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
const PAGE_PATH_PATTERN = /^\/(album|track)\/([^/]+)\/?$/i;
const EMBED_ID_PATTERN = /EmbeddedPlayer\/(album|track)=(\d+)/i;
const EMBED_SRC_PATTERN = /src=["']([^"']*EmbeddedPlayer[^"']*)["']/i;
const PAGE_HREF_PATTERN =
  /href=["']([^"']*bandcamp\.com\/(?:album|track)\/[^"']*)["']/i;
const ITEM_ID_PATTERN = /^\d+$/;

export const BANDCAMP_DARK_BACKGROUND = "#303030";
export const BANDCAMP_LIGHT_BACKGROUND = "#FFFFFF";

export type BandcampPage = {
  url: string;
  itemType: BandcampItemType;
};

export type ResolvedBandcampItem = BandcampWidgetData;

export type BandcampEmbedOptions = {
  itemId: string;
  itemType: BandcampItemType;
  size: CardSize;
  background: string;
  accent: string;
};

export function getBandcampBackgroundColor(mode: "light" | "dark"): string {
  return mode === "dark" ? BANDCAMP_DARK_BACKGROUND : BANDCAMP_LIGHT_BACKGROUND;
}

export function isBandcampHost(hostname: string): boolean {
  const host = hostname.toLowerCase();

  return host === "bandcamp.com" || host.endsWith(".bandcamp.com");
}

export function parseBandcampPageUrl(input: string): BandcampPage | null {
  const trimmed = input.trim();

  if (trimmed === "") {
    return null;
  }

  let url: URL;

  try {
    url = new URL(
      SCHEME_PATTERN.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
  } catch {
    return null;
  }

  if (url.protocol !== "https:") {
    return null;
  }

  if (url.username !== "" || url.password !== "") {
    return null;
  }

  if (!isBandcampHost(url.hostname)) {
    return null;
  }

  const match = PAGE_PATH_PATTERN.exec(url.pathname);

  if (!match) {
    return null;
  }

  return {
    url: `${url.origin}${url.pathname.replace(/\/+$/, "")}`,
    itemType: match[1].toLowerCase() as BandcampItemType,
  };
}

export function parseBandcampEmbedInput(
  input: string,
): ResolvedBandcampItem | null {
  const trimmed = input.trim();

  if (trimmed === "") {
    return null;
  }

  const match = EMBED_ID_PATTERN.exec(trimmed);

  if (!match) {
    return null;
  }

  const pageHref = PAGE_HREF_PATTERN.exec(trimmed)?.[1] ?? "";
  const page = pageHref === "" ? null : parseBandcampPageUrl(pageHref);
  const embedSrc = EMBED_SRC_PATTERN.exec(trimmed)?.[1]?.trim() ?? "";

  return {
    type: "bandcamp",
    url: page?.url ?? (embedSrc !== "" ? embedSrc : trimmed),
    itemId: match[2],
    itemType: match[1].toLowerCase() as BandcampItemType,
  };
}

export async function resolveBandcampItem(
  input: string,
): Promise<ResolvedBandcampItem | null> {
  const embed = parseBandcampEmbedInput(input);

  if (embed) {
    return embed;
  }

  const page = parseBandcampPageUrl(input);

  if (!page) {
    return null;
  }

  try {
    const response = await fetch(
      `/api/embed?provider=bandcamp&url=${encodeURIComponent(page.url)}`,
      { headers: { accept: "application/json" } },
    );

    if (!response.ok) {
      return null;
    }

    const data: unknown = await response.json();

    if (!isRecord(data) || typeof data.html !== "string") {
      return null;
    }

    const itemId = extractBandcampItemId(data.html);

    if (!ITEM_ID_PATTERN.test(itemId)) {
      return null;
    }

    return {
      type: "bandcamp",
      url: page.url,
      itemId,
      itemType: page.itemType,
    };
  } catch {
    return null;
  }
}

export function getBandcampEmbedUrl({
  itemId,
  itemType,
  size,
  background,
  accent,
}: BandcampEmbedOptions): string {
  if (itemId === "") {
    return "";
  }

  const base = `https://bandcamp.com/EmbeddedPlayer/${itemType}=${itemId}/size=large/bgcol=${toBandcampColor(background)}/linkcol=${toBandcampColor(accent)}`;

  switch (size) {
    case "2x4":
      return `${base}/tracklist=true/transparent=true/`;
    case "4x2":
      return `${base}/tracklist=false/artwork=small/transparent=true/`;
    case "2x2":
    case "4x4":
    case "1x1":
      return `${base}/minimal=true/transparent=true/`;
  }
}

function toBandcampColor(hex: string): string {
  return hex.replace("#", "").trim().toUpperCase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
