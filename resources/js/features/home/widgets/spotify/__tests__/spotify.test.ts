import {
  extractSpotifyBackground,
  getSpotifyBackgroundColor,
  getSpotifyEmbedUrl,
  getSpotifyItem,
} from "@/features/home/widgets/spotify/spotify";

const PLAYLIST_ID = "37i9dQZF1DXcBWIGoYBM5M";
const ALBUM_ID = "220nV5SgZpkbPNx2aXsEly";

function embedHtml(visualIdentity: unknown): string {
  const data = {
    props: { pageProps: { state: { data: { entity: { visualIdentity } } } } },
  };

  return `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script>`;
}

describe("getSpotifyItem", () => {
  it.each([
    [
      `https://open.spotify.com/playlist/${PLAYLIST_ID}`,
      { type: "playlist", id: PLAYLIST_ID },
    ],
    [
      `https://open.spotify.com/playlist/${PLAYLIST_ID}?si=abc123`,
      { type: "playlist", id: PLAYLIST_ID },
    ],
    [
      `open.spotify.com/playlist/${PLAYLIST_ID}`,
      { type: "playlist", id: PLAYLIST_ID },
    ],
    [
      `https://open.spotify.com/embed/playlist/${PLAYLIST_ID}?utm_source=generator&theme=0`,
      { type: "playlist", id: PLAYLIST_ID },
    ],
    [
      `https://open.spotify.com/intl-fr/playlist/${PLAYLIST_ID}`,
      { type: "playlist", id: PLAYLIST_ID },
    ],
    [
      `https://open.spotify.com/intl-fr/album/${ALBUM_ID}`,
      { type: "album", id: ALBUM_ID },
    ],
    [
      `https://open.spotify.com/album/${ALBUM_ID}`,
      { type: "album", id: ALBUM_ID },
    ],
    [
      `https://open.spotify.com/track/${ALBUM_ID}`,
      { type: "track", id: ALBUM_ID },
    ],
    [
      `https://open.spotify.com/artist/${ALBUM_ID}`,
      { type: "artist", id: ALBUM_ID },
    ],
    [
      `https://open.spotify.com/show/${ALBUM_ID}`,
      { type: "show", id: ALBUM_ID },
    ],
    [
      `https://open.spotify.com/episode/${ALBUM_ID}`,
      { type: "episode", id: ALBUM_ID },
    ],
    [`spotify:album:${ALBUM_ID}`, { type: "album", id: ALBUM_ID }],
    [`spotify:playlist:${PLAYLIST_ID}`, { type: "playlist", id: PLAYLIST_ID }],
    [
      `  https://open.spotify.com/album/${ALBUM_ID}  `,
      { type: "album", id: ALBUM_ID },
    ],
    [PLAYLIST_ID, { type: "playlist", id: PLAYLIST_ID }],
  ])("extracts the item from %s", (input, expected) => {
    expect(getSpotifyItem(input)).toEqual(expected);
  });

  it.each([
    "",
    "   ",
    "not a url",
    `https://example.com/album/${ALBUM_ID}`,
    `https://open.spotify.com.evil.example/album/${ALBUM_ID}`,
    "https://open.spotify.com/collection/tracks",
    "https://open.spotify.com/album/too-short",
    "https://open.spotify.com/album",
    `http://open.spotify.com/album/${ALBUM_ID}`,
  ])("rejects %p", (input) => {
    expect(getSpotifyItem(input)).toBeNull();
  });
});

describe("getSpotifyEmbedUrl", () => {
  it("builds the embed URL for a playlist", () => {
    expect(getSpotifyEmbedUrl({ type: "playlist", id: PLAYLIST_ID })).toBe(
      `https://open.spotify.com/embed/playlist/${PLAYLIST_ID}?utm_source=generator&theme=1`,
    );
  });

  it("builds the embed URL for an album", () => {
    expect(getSpotifyEmbedUrl({ type: "album", id: ALBUM_ID })).toBe(
      `https://open.spotify.com/embed/album/${ALBUM_ID}?utm_source=generator&theme=1`,
    );
  });

  it("returns an empty string without an item", () => {
    expect(getSpotifyEmbedUrl(null)).toBe("");
  });
});

describe("extractSpotifyBackground", () => {
  it("reads the cover background color", () => {
    const html = embedHtml({
      backgroundBase: { alpha: 255, blue: 3, green: 93, red: 48 },
      backgroundTintedBase: { alpha: 255, blue: 0, green: 58, red: 17 },
    });

    expect(extractSpotifyBackground(html)).toEqual({
      red: 48,
      green: 93,
      blue: 3,
    });
  });

  it.each([
    "",
    "<html><body>Client Challenge</body></html>",
    '<script id="__NEXT_DATA__" type="application/json">{not json}</script>',
    embedHtml(null),
    embedHtml({ backgroundBase: { red: 48, green: 93 } }),
    embedHtml({ backgroundBase: { red: 300, green: 93, blue: 3 } }),
    embedHtml({ backgroundBase: { red: "48", green: 93, blue: 3 } }),
  ])("returns null for %p", (html) => {
    expect(extractSpotifyBackground(html)).toBeNull();
  });
});

describe("getSpotifyBackgroundColor", () => {
  const background = { red: 48, green: 93, blue: 3 };

  it("keeps the cover color in light mode", () => {
    expect(getSpotifyBackgroundColor(background, "light")).toBe(
      "rgb(48, 93, 3)",
    );
  });

  it("dims the cover color in dark mode", () => {
    expect(getSpotifyBackgroundColor(background, "dark")).toBe(
      "rgb(29, 56, 2)",
    );
  });
});
