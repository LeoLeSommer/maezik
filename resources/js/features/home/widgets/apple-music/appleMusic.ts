import type {
  AppleMusicCanvas,
  AppleMusicItem,
  AppleMusicItemType,
} from "@/features/home/widgets/apple-music/types";

const EMBED_WIDTH = 450;
const EMBED_HEIGHT = 450;

const ITEM_ID_PATTERN = /^\d+$/;
const PLAYLIST_ID_PATTERN = /^pl\.[A-Za-z0-9._-]+$/;
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
const COUNTRY_PATTERN = /^[a-z]{2}$/i;
const ITEM_TYPES: readonly AppleMusicItemType[] = [
  "album",
  "artist",
  "playlist",
  "song",
];
const HOSTS = new Set(["music.apple.com", "geo.music.apple.com"]);

export function getAppleMusicItem(input: string): AppleMusicItem | null {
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

  const host = url.hostname.toLowerCase();

  if (!HOSTS.has(host)) {
    return null;
  }

  let segments = url.pathname.split("/").filter(Boolean);
  let country = "us";

  if (segments.length >= 3 && COUNTRY_PATTERN.test(segments[0])) {
    country = segments[0].toLowerCase();
    segments = segments.slice(1);
  }

  if (segments.length !== 2 && segments.length !== 3) {
    return null;
  }

  const type = segments[0].toLowerCase();
  const id = segments[segments.length - 1];

  if (!isAppleMusicItemType(type)) {
    return null;
  }

  if (type === "playlist") {
    if (!PLAYLIST_ID_PATTERN.test(id)) {
      return null;
    }

    return { type, id, country };
  }

  if (!ITEM_ID_PATTERN.test(id)) {
    return null;
  }

  if (type === "album") {
    const songId = url.searchParams.get("i");

    if (songId !== null && ITEM_ID_PATTERN.test(songId)) {
      return { type: "song", id: songId, country };
    }
  }

  return { type, id, country };
}

export function getAppleMusicEmbedUrl(
  item: AppleMusicItem | null,
  mode: "light" | "dark",
): string {
  if (!item) {
    return "";
  }

  return `https://embed.music.apple.com/${item.country}/${item.type}/${item.id}?theme=${mode}`;
}

export function getAppleMusicCanvas(width: number): AppleMusicCanvas {
  if (width <= 0) {
    return {
      virtualWidth: EMBED_WIDTH,
      virtualHeight: EMBED_HEIGHT,
      scale: 1,
    };
  }

  return {
    virtualWidth: EMBED_WIDTH,
    virtualHeight: EMBED_HEIGHT,
    scale: width / EMBED_WIDTH,
  };
}

function isAppleMusicItemType(value: string): value is AppleMusicItemType {
  return (ITEM_TYPES as readonly string[]).includes(value);
}
