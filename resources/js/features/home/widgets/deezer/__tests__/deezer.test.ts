import {
  getDeezerEmbedUrl,
  getDeezerItem,
} from "@/features/home/widgets/deezer/deezer";

describe("getDeezerItem", () => {
  it.each([
    ["https://www.deezer.com/track/3135556", { type: "track", id: "3135556" }],
    ["https://www.deezer.com/fr/album/302127", { type: "album", id: "302127" }],
    [
      "https://www.deezer.com/en/playlist/908622995",
      { type: "playlist", id: "908622995" },
    ],
    ["https://deezer.com/artist/27", { type: "artist", id: "27" }],
    ["deezer.com/fr/track/3135556", { type: "track", id: "3135556" }],
    [
      "https://www.deezer.com/fr/track/3135556?utm_source=share",
      { type: "track", id: "3135556" },
    ],
    [
      "https://www.deezer.com/pt-br/album/302127/",
      { type: "album", id: "302127" },
    ],
    [
      "  https://www.deezer.com/album/302127  ",
      { type: "album", id: "302127" },
    ],
  ])("extracts the item from %s", (input, expected) => {
    expect(getDeezerItem(input)).toEqual(expected);
  });

  it.each([
    "",
    "   ",
    "not a url",
    "3135556",
    "https://deezer.page.link/abc123",
    "https://example.com/track/3135556",
    "https://deezer.com.evil.example/track/3135556",
    "https://www.deezer.com/genre/132",
    "https://www.deezer.com/track/abc",
    "https://www.deezer.com/track",
    "https://www.deezer.com/en/track/3135556/extra",
    "http://www.deezer.com/track/3135556",
  ])("rejects %p", (input) => {
    expect(getDeezerItem(input)).toBeNull();
  });
});

describe("getDeezerEmbedUrl", () => {
  it("builds the light embed URL", () => {
    expect(
      getDeezerEmbedUrl({ type: "playlist", id: "908622995" }, "light"),
    ).toBe("https://widget.deezer.com/widget/light/playlist/908622995");
  });

  it("builds the dark embed URL", () => {
    expect(getDeezerEmbedUrl({ type: "album", id: "302127" }, "dark")).toBe(
      "https://widget.deezer.com/widget/dark/album/302127",
    );
  });

  it("returns an empty string without an item", () => {
    expect(getDeezerEmbedUrl(null, "light")).toBe("");
  });
});
