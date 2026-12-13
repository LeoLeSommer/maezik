import {
  getYoutubeEmbedUrl,
  getYoutubeThumbnailUrl,
  getYoutubeVideoId,
} from "@/features/home/widgets/youtube/youtube";

describe("getYoutubeVideoId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtube.com/watch?v=dQw4w9WgXcQ&t=42", "dQw4w9WgXcQ"],
    ["youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ?start=5", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/live/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://music.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["  https://youtu.be/dQw4w9WgXcQ  ", "dQw4w9WgXcQ"],
    ["dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("extracts the video id from %s", (input, expected) => {
    expect(getYoutubeVideoId(input)).toBe(expected);
  });

  it.each([
    "",
    "   ",
    "not a url",
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=too-short",
    "https://youtu.be/too-short",
    "https://youtube.com/watch",
  ])("rejects %p", (input) => {
    expect(getYoutubeVideoId(input)).toBe("");
  });
});

describe("getYoutubeThumbnailUrl", () => {
  it("builds the thumbnail URL for a video id", () => {
    expect(getYoutubeThumbnailUrl("dQw4w9WgXcQ")).toBe(
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    );
  });

  it("returns an empty string without a video id", () => {
    expect(getYoutubeThumbnailUrl("")).toBe("");
  });
});

describe("getYoutubeEmbedUrl", () => {
  it("builds the embed URL for a video id", () => {
    expect(getYoutubeEmbedUrl("dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0&iv_load_policy=3&fs=0",
    );
  });

  it("returns an empty string without a video id", () => {
    expect(getYoutubeEmbedUrl("")).toBe("");
  });
});
