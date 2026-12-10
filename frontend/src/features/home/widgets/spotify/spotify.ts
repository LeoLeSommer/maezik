import type {
  SpotifyItem,
  SpotifyItemType,
} from "@/features/home/widgets/spotify/types";

const ITEM_ID_PATTERN = /^[A-Za-z0-9]{22}$/;
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
const URI_PATTERN =
  /^spotify:(album|artist|episode|playlist|show|track):([A-Za-z0-9]{22})$/i;
const NEXT_DATA_PATTERN =
  /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/;
const ITEM_TYPES: readonly SpotifyItemType[] = [
  "album",
  "artist",
  "episode",
  "playlist",
  "show",
  "track",
];
const BACKGROUND_PATH = [
  "props",
  "pageProps",
  "state",
  "data",
  "entity",
  "visualIdentity",
  "backgroundBase",
] as const;

// The light embed paints the cover color, so dark mode dims it instead of using Spotify's fixed dark player.
export const SPOTIFY_DARK_BRIGHTNESS = 0.6;

export type SpotifyBackground = {
  red: number;
  green: number;
  blue: number;
};

export function getSpotifyItem(input: string): SpotifyItem | null {
  const trimmed = input.trim();

  if (trimmed === "") {
    return null;
  }

  if (ITEM_ID_PATTERN.test(trimmed)) {
    return { type: "playlist", id: trimmed };
  }

  const uriMatch = URI_PATTERN.exec(trimmed);

  if (uriMatch) {
    return {
      type: uriMatch[1].toLowerCase() as SpotifyItemType,
      id: uriMatch[2],
    };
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

  if (host !== "open.spotify.com") {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);

  for (let index = 0; index < segments.length - 1; index += 1) {
    const type = segments[index].toLowerCase();
    const id = segments[index + 1];

    if (isSpotifyItemType(type) && ITEM_ID_PATTERN.test(id)) {
      return { type, id };
    }
  }

  return null;
}

export function getSpotifyEmbedUrl(item: SpotifyItem | null): string {
  if (!item) {
    return "";
  }

  return `https://open.spotify.com/embed/${item.type}/${item.id}?utm_source=generator&theme=1`;
}

export function extractSpotifyBackground(
  html: string,
): SpotifyBackground | null {
  const match = NEXT_DATA_PATTERN.exec(html);

  if (!match) {
    return null;
  }

  let data: unknown;

  try {
    data = JSON.parse(match[1]);
  } catch {
    return null;
  }

  let current: unknown = data;

  for (const key of BACKGROUND_PATH) {
    if (!isRecord(current)) {
      return null;
    }

    current = current[key];
  }

  return isSpotifyBackground(current)
    ? { red: current.red, green: current.green, blue: current.blue }
    : null;
}

export function getSpotifyBackgroundColor(
  background: SpotifyBackground,
  mode: "light" | "dark",
): string {
  const brightness = mode === "dark" ? SPOTIFY_DARK_BRIGHTNESS : 1;

  return `rgb(${scaleChannel(background.red, brightness)}, ${scaleChannel(background.green, brightness)}, ${scaleChannel(background.blue, brightness)})`;
}

export function isSpotifyBackground(
  value: unknown,
): value is SpotifyBackground {
  return (
    isRecord(value) &&
    isChannel(value.red) &&
    isChannel(value.green) &&
    isChannel(value.blue)
  );
}

function isSpotifyItemType(value: string): value is SpotifyItemType {
  return (ITEM_TYPES as readonly string[]).includes(value);
}

function isChannel(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 255
  );
}

function scaleChannel(value: number, brightness: number): number {
  return Math.round(value * brightness);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
