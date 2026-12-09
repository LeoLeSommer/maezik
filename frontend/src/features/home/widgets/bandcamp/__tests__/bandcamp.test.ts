import {
  getBandcampBackgroundColor,
  getBandcampEmbedUrl,
  isBandcampHost,
  parseBandcampEmbedInput,
  parseBandcampPageUrl,
  resolveBandcampItem,
} from "@/features/home/widgets/bandcamp/bandcamp";

const EMBED_ALBUM =
  "https://bandcamp.com/EmbeddedPlayer/album=2267467465/size=large/bgcol=333333/linkcol=2ebd35/minimal=true/transparent=true/";

describe("getBandcampBackgroundColor", () => {
  it("returns the dark player surface", () => {
    expect(getBandcampBackgroundColor("dark")).toBe("#303030");
  });

  it("returns the light player surface", () => {
    expect(getBandcampBackgroundColor("light")).toBe("#FFFFFF");
  });
});

describe("isBandcampHost", () => {
  it.each(["bandcamp.com", "artist.bandcamp.com", "a.b.bandcamp.com"])(
    "accepts %s",
    (host) => {
      expect(isBandcampHost(host)).toBe(true);
    },
  );

  it.each(["example.com", "bandcamp.com.evil.example", "notbandcamp.com"])(
    "rejects %s",
    (host) => {
      expect(isBandcampHost(host)).toBe(false);
    },
  );
});

describe("parseBandcampPageUrl", () => {
  it.each([
    [
      "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      "album",
    ],
    [
      "https://postcanem.bandcamp.com/album/post-canem-mixtape/",
      "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      "album",
    ],
    [
      "https://postcanem.bandcamp.com/album/post-canem-mixtape?from=embed",
      "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      "album",
    ],
    [
      "postcanem.bandcamp.com/album/post-canem-mixtape",
      "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      "album",
    ],
    [
      "https://artist.bandcamp.com/track/some-track",
      "https://artist.bandcamp.com/track/some-track",
      "track",
    ],
    ["https://bandcamp.com/album/x", "https://bandcamp.com/album/x", "album"],
    [
      "https://www.bandcamp.com/album/x",
      "https://www.bandcamp.com/album/x",
      "album",
    ],
    [
      "  https://postcanem.bandcamp.com/album/post-canem-mixtape  ",
      "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      "album",
    ],
  ])("parses %s", (input, url, itemType) => {
    expect(parseBandcampPageUrl(input)).toEqual({ url, itemType });
  });

  it.each([
    "",
    "   ",
    "not a url",
    "https://example.com/album/post-canem-mixtape",
    "https://bandcamp.com.evil.example/album/post-canem-mixtape",
    "https://notbandcamp.com/album/post-canem-mixtape",
    "https://postcanem.bandcamp.com/album",
    "https://postcanem.bandcamp.com/album/slug/extra",
    "http://postcanem.bandcamp.com/album/slug",
    "ftp://postcanem.bandcamp.com/album/slug",
    "https://user:pass@postcanem.bandcamp.com/album/slug",
  ])("rejects %p", (input) => {
    expect(parseBandcampPageUrl(input)).toBeNull();
  });
});

describe("parseBandcampEmbedInput", () => {
  it("parses a raw embed URL", () => {
    expect(parseBandcampEmbedInput(EMBED_ALBUM)).toEqual({
      type: "bandcamp",
      url: EMBED_ALBUM,
      itemId: "2267467465",
      itemType: "album",
    });
  });

  it("parses an iframe snippet and keeps the album page URL", () => {
    const snippet = `<iframe style="border: 0; width: 350px; height: 350px;" src="https://bandcamp.com/EmbeddedPlayer/album=2267467465/size=large/bgcol=333333/linkcol=2ebd35/minimal=true/transparent=true/" seamless><a href="https://postcanem.bandcamp.com/album/post-canem-mixtape">Post Canem Mixtape de Post Canem</a></iframe>`;

    expect(parseBandcampEmbedInput(snippet)).toEqual({
      type: "bandcamp",
      url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      itemId: "2267467465",
      itemType: "album",
    });
  });

  it("falls back to the iframe src without a page link", () => {
    const snippet = `<iframe src="https://bandcamp.com/EmbeddedPlayer/track=12345/size=large/transparent=true/"></iframe>`;

    expect(parseBandcampEmbedInput(snippet)).toEqual({
      type: "bandcamp",
      url: "https://bandcamp.com/EmbeddedPlayer/track=12345/size=large/transparent=true/",
      itemId: "12345",
      itemType: "track",
    });
  });

  it.each([
    "",
    "   ",
    "https://postcanem.bandcamp.com/album/post-canem-mixtape",
    '<a href="https://postcanem.bandcamp.com/album/post-canem-mixtape">Album</a>',
  ])("rejects %p", (input) => {
    expect(parseBandcampEmbedInput(input)).toBeNull();
  });
});

describe("getBandcampEmbedUrl", () => {
  const options = {
    itemId: "2267467465",
    itemType: "album" as const,
    background: "#1C2225",
    accent: "#5B7F6B",
  };
  const base =
    "https://bandcamp.com/EmbeddedPlayer/album=2267467465/size=large/bgcol=1C2225/linkcol=5B7F6B";

  it.each([
    ["2x2", `${base}/minimal=true/transparent=true/`],
    ["4x4", `${base}/minimal=true/transparent=true/`],
    ["2x4", `${base}/tracklist=true/transparent=true/`],
    ["4x2", `${base}/tracklist=false/artwork=small/transparent=true/`],
  ] as const)("builds the %s layout", (size, expected) => {
    expect(getBandcampEmbedUrl({ ...options, size })).toBe(expected);
  });

  it("builds a track embed", () => {
    expect(
      getBandcampEmbedUrl({
        ...options,
        itemId: "12345",
        itemType: "track",
        size: "2x4",
      }),
    ).toBe(
      "https://bandcamp.com/EmbeddedPlayer/track=12345/size=large/bgcol=1C2225/linkcol=5B7F6B/tracklist=true/transparent=true/",
    );
  });

  it("returns an empty string without an item id", () => {
    expect(getBandcampEmbedUrl({ ...options, itemId: "", size: "2x2" })).toBe(
      "",
    );
  });
});

describe("resolveBandcampItem", () => {
  it("resolves an embed input without calling the API", async () => {
    const fetchSpy = jest.spyOn(globalThis, "fetch");

    await expect(resolveBandcampItem(EMBED_ALBUM)).resolves.toEqual({
      type: "bandcamp",
      url: EMBED_ALBUM,
      itemId: "2267467465",
      itemType: "album",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("resolves a page URL through the API", async () => {
    const fetchSpy = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ itemId: "42", itemType: "album" }), {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );

    await expect(
      resolveBandcampItem("https://artist.bandcamp.com/album/slug"),
    ).resolves.toEqual({
      type: "bandcamp",
      url: "https://artist.bandcamp.com/album/slug",
      itemId: "42",
      itemType: "album",
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/bandcamp?url=https%3A%2F%2Fartist.bandcamp.com%2Falbum%2Fslug",
      expect.anything(),
    );
  });

  it.each([
    ["a failed response", () => new Response("nope", { status: 502 })],
    [
      "an invalid payload",
      () =>
        new Response(JSON.stringify({ itemId: "nope", itemType: "album" }), {
          headers: { "content-type": "application/json" },
          status: 200,
        }),
    ],
  ])("returns null on %s", async (_label, response) => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue(response());

    await expect(
      resolveBandcampItem("https://artist.bandcamp.com/album/slug"),
    ).resolves.toBeNull();
  });

  it("returns null on a network error", async () => {
    jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

    await expect(
      resolveBandcampItem("https://artist.bandcamp.com/album/slug"),
    ).resolves.toBeNull();
  });

  it("returns null for an invalid input", async () => {
    await expect(
      resolveBandcampItem("https://example.com/album/slug"),
    ).resolves.toBeNull();
  });
});
