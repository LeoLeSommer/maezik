import type {
  DeezerItem,
  DeezerItemType,
} from "@/features/home/widgets/deezer/types";

const ITEM_ID_PATTERN = /^\d+$/;
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
const LOCALE_PATTERN = /^[a-z]{2}(?:-[a-z]{2})?$/i;
const ITEM_TYPES: readonly DeezerItemType[] = [
  "album",
  "artist",
  "playlist",
  "track",
];

export function getDeezerItem(input: string): DeezerItem | null {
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

  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (host !== "deezer.com") {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  let parts: string[] | null = null;

  if (segments.length === 2) {
    parts = segments;
  } else if (segments.length === 3 && LOCALE_PATTERN.test(segments[0])) {
    parts = segments.slice(1);
  }

  if (!parts) {
    return null;
  }

  const type = parts[0].toLowerCase();
  const id = parts[1];

  if (isDeezerItemType(type) && ITEM_ID_PATTERN.test(id)) {
    return { type, id };
  }

  return null;
}

export function getDeezerEmbedUrl(
  item: DeezerItem | null,
  mode: "light" | "dark",
): string {
  if (!item) {
    return "";
  }

  return `https://widget.deezer.com/widget/${mode}/${item.type}/${item.id}`;
}

function isDeezerItemType(value: string): value is DeezerItemType {
  return (ITEM_TYPES as readonly string[]).includes(value);
}
