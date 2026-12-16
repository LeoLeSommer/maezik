import {
  getAppleMusicCanvas,
  getAppleMusicEmbedUrl,
  getAppleMusicItem,
} from "@/features/home/widgets/apple-music/appleMusic";

describe("getAppleMusicItem", () => {
  it.each([
    [
      "https://music.apple.com/fr/album/random-access-memories/617154241",
      { type: "album", id: "617154241", country: "fr" },
    ],
    [
      "https://music.apple.com/fr/album/random-access-memories/617154241?i=617154246",
      { type: "song", id: "617154246", country: "fr" },
    ],
    [
      "https://music.apple.com/us/song/some-song/617154246",
      { type: "song", id: "617154246", country: "us" },
    ],
    [
      "https://music.apple.com/fr/playlist/name/pl.u-9q7E1VwYQ9beD",
      { type: "playlist", id: "pl.u-9q7E1VwYQ9beD", country: "fr" },
    ],
    [
      "https://music.apple.com/fr/artist/daft-punk/5468295",
      { type: "artist", id: "5468295", country: "fr" },
    ],
    [
      "https://geo.music.apple.com/fr/album/x/617154241?uo=4",
      { type: "album", id: "617154241", country: "fr" },
    ],
    [
      "music.apple.com/fr/song/x/617154246",
      { type: "song", id: "617154246", country: "fr" },
    ],
    [
      "https://music.apple.com/album/random-access-memories/617154241",
      { type: "album", id: "617154241", country: "us" },
    ],
    [
      "  https://music.apple.com/fr/album/x/617154241  ",
      { type: "album", id: "617154241", country: "fr" },
    ],
    [
      "https://music.apple.com/fr/album/617154241",
      { type: "album", id: "617154241", country: "fr" },
    ],
  ])("extracts the item from %s", (input, expected) => {
    expect(getAppleMusicItem(input)).toEqual(expected);
  });

  it.each([
    "",
    "   ",
    "not a url",
    "617154241",
    "http://music.apple.com/fr/album/x/617154241",
    "https://music.apple.com/fr/music-video/x/617154241",
    "https://music.apple.com/fr/album/x/abc",
    "https://music.apple.com/fr/album/x",
    "https://music.apple.com/fr/album/x/617154241/extra",
    "https://itunes.apple.com/fr/album/x/617154241",
    "https://music.apple.com.evil.example/fr/album/x/617154241",
    "https://music.apple.com/fr/playlist/x/notapl",
    "https://user:pass@music.apple.com/fr/album/x/617154241",
  ])("rejects %p", (input) => {
    expect(getAppleMusicItem(input)).toBeNull();
  });
});

describe("getAppleMusicEmbedUrl", () => {
  const album = { type: "album" as const, id: "617154241", country: "fr" };

  it("builds the light embed URL", () => {
    expect(getAppleMusicEmbedUrl(album, "light")).toBe(
      "https://embed.music.apple.com/fr/album/617154241?theme=light",
    );
  });

  it("builds the dark embed URL", () => {
    expect(getAppleMusicEmbedUrl(album, "dark")).toBe(
      "https://embed.music.apple.com/fr/album/617154241?theme=dark",
    );
  });

  it("returns an empty string without an item", () => {
    expect(getAppleMusicEmbedUrl(null, "light")).toBe("");
  });
});

describe("getAppleMusicCanvas", () => {
  it("renders the embed at its natural width and scales it to the card", () => {
    expect(getAppleMusicCanvas(450)).toEqual({
      virtualWidth: 450,
      virtualHeight: 450,
      scale: 1,
    });
    expect(getAppleMusicCanvas(280)).toEqual({
      virtualWidth: 450,
      virtualHeight: 450,
      scale: 280 / 450,
    });
  });

  it("sizes the scaled canvas to the rendered card width", () => {
    const canvas = getAppleMusicCanvas(320);

    expect(canvas.virtualWidth * canvas.scale).toBeCloseTo(320);
  });

  it("falls back to an unscaled canvas without a width", () => {
    expect(getAppleMusicCanvas(0)).toEqual({
      virtualWidth: 450,
      virtualHeight: 450,
      scale: 1,
    });
  });
});
