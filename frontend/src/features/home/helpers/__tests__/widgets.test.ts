import {
  createInitialWidgets,
  EMPTY_TEXT_WIDGET,
  getWidget,
  removeWidget,
  setBandcampWidget,
  setLinkWidget,
  setVideoWidget,
  setWidgetText,
  setYoutubeWidget,
  trimWidgetTextEnds,
} from "@/features/home/helpers/widgets";

describe("createInitialWidgets", () => {
  it("maps every card id to a text widget", () => {
    expect(createInitialWidgets({ a: "Hello", b: "" })).toEqual({
      a: { type: "text", text: "Hello" },
      b: { type: "text", text: "" },
    });
  });

  it("returns an empty map for no texts", () => {
    expect(createInitialWidgets({})).toEqual({});
  });
});

describe("getWidget", () => {
  it("returns the widget stored for the card", () => {
    const widgets = createInitialWidgets({ a: "Hello" });

    expect(getWidget(widgets, "a")).toEqual({ type: "text", text: "Hello" });
  });

  it("falls back to the empty text widget", () => {
    expect(getWidget({}, "missing")).toBe(EMPTY_TEXT_WIDGET);
  });
});

describe("setWidgetText", () => {
  it("adds a widget for a new card", () => {
    expect(setWidgetText({}, "card-1", "Bonjour")).toEqual({
      "card-1": { type: "text", text: "Bonjour" },
    });
  });

  it("replaces the text without mutating the previous map", () => {
    const initial = createInitialWidgets({ a: "Old" });
    const next = setWidgetText(initial, "a", "New");

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({ type: "text", text: "New" });
    expect(initial.a).toEqual({ type: "text", text: "Old" });
  });

  it("returns the same map when the text is unchanged", () => {
    const initial = createInitialWidgets({ a: "Same" });

    expect(setWidgetText(initial, "a", "Same")).toBe(initial);
  });
});

describe("setLinkWidget", () => {
  it("adds a link widget for a new card", () => {
    expect(
      setLinkWidget({}, "card-1", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
      }),
    ).toEqual({
      "card-1": { type: "link", url: "https://expo.dev", label: "Expo" },
    });
  });

  it("replaces the link without mutating the previous map", () => {
    const initial = setLinkWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });
    const next = setLinkWidget(initial, "a", {
      type: "link",
      url: "https://docs.expo.dev",
      label: "Docs",
    });

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({
      type: "link",
      url: "https://docs.expo.dev",
      label: "Docs",
    });
    expect(initial.a).toEqual({
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });
  });

  it("returns the same map when the link is unchanged", () => {
    const initial = setLinkWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });

    expect(
      setLinkWidget(initial, "a", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
      }),
    ).toBe(initial);
  });

  it("updates the image without changing the link", () => {
    const initial = setLinkWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });
    const image = {
      uri: "https://example.com/cover.png",
      scale: 1.5,
      offsetX: 0.1,
      offsetY: -0.2,
    };
    const next = setLinkWidget(initial, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
      image,
    });

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
      image,
    });
  });

  it("keeps the same map when the image values are equal", () => {
    const image = {
      uri: "https://example.com/cover.png",
      scale: 1.5,
      offsetX: 0.1,
      offsetY: -0.2,
    };
    const initial = setLinkWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
      image,
    });

    expect(
      setLinkWidget(initial, "a", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
        image: { ...image },
      }),
    ).toBe(initial);
  });

  it("clears the image when it is omitted", () => {
    const initial = setLinkWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
      image: {
        uri: "https://example.com/cover.png",
        scale: 1,
        offsetX: 0,
        offsetY: 0,
      },
    });
    const next = setLinkWidget(initial, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });
  });
});

describe("setVideoWidget", () => {
  it("adds a video widget for a new card", () => {
    expect(
      setVideoWidget({}, "card-1", { type: "video", uri: "file://clip.mp4" }),
    ).toEqual({
      "card-1": { type: "video", uri: "file://clip.mp4" },
    });
  });

  it("returns the same map when the video is unchanged", () => {
    const initial = setVideoWidget({}, "a", {
      type: "video",
      uri: "file://clip.mp4",
    });

    expect(
      setVideoWidget(initial, "a", {
        type: "video",
        uri: "file://clip.mp4",
      }),
    ).toBe(initial);
  });

  it("replaces the video without mutating the previous map", () => {
    const initial = setVideoWidget({}, "a", {
      type: "video",
      uri: "file://first.mp4",
    });
    const next = setVideoWidget(initial, "a", {
      type: "video",
      uri: "file://second.mp4",
    });

    expect(next).not.toBe(initial);
    expect(initial.a).toEqual({ type: "video", uri: "file://first.mp4" });
    expect(next.a).toEqual({ type: "video", uri: "file://second.mp4" });
  });
});

describe("setYoutubeWidget", () => {
  it("adds a YouTube widget for a new card", () => {
    expect(
      setYoutubeWidget({}, "card-1", {
        type: "youtube",
        url: "https://youtu.be/dQw4w9WgXcQ",
      }),
    ).toEqual({
      "card-1": {
        type: "youtube",
        url: "https://youtu.be/dQw4w9WgXcQ",
      },
    });
  });

  it("returns the same map when the URL is unchanged", () => {
    const initial = setYoutubeWidget({}, "a", {
      type: "youtube",
      url: "https://youtu.be/dQw4w9WgXcQ",
    });

    expect(
      setYoutubeWidget(initial, "a", {
        type: "youtube",
        url: "https://youtu.be/dQw4w9WgXcQ",
      }),
    ).toBe(initial);
  });
});

describe("setBandcampWidget", () => {
  it("adds a Bandcamp widget for a new card", () => {
    expect(
      setBandcampWidget({}, "card-1", {
        type: "bandcamp",
        url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
        itemId: "2267467465",
        itemType: "album",
      }),
    ).toEqual({
      "card-1": {
        type: "bandcamp",
        url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
        itemId: "2267467465",
        itemType: "album",
      },
    });
  });

  it("returns the same map when the widget is unchanged", () => {
    const initial = setBandcampWidget({}, "a", {
      type: "bandcamp",
      url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      itemId: "2267467465",
      itemType: "album",
    });

    expect(
      setBandcampWidget(initial, "a", {
        type: "bandcamp",
        url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
        itemId: "2267467465",
        itemType: "album",
      }),
    ).toBe(initial);
  });

  it("replaces the resolved item without mutating the previous map", () => {
    const initial = setBandcampWidget({}, "a", {
      type: "bandcamp",
      url: "https://artist.bandcamp.com/album/first",
      itemId: "1",
      itemType: "album",
    });
    const next = setBandcampWidget(initial, "a", {
      type: "bandcamp",
      url: "https://artist.bandcamp.com/track/second",
      itemId: "2",
      itemType: "track",
    });

    expect(next).not.toBe(initial);
    expect(initial.a).toEqual({
      type: "bandcamp",
      url: "https://artist.bandcamp.com/album/first",
      itemId: "1",
      itemType: "album",
    });
    expect(next.a).toEqual({
      type: "bandcamp",
      url: "https://artist.bandcamp.com/track/second",
      itemId: "2",
      itemType: "track",
    });
  });
});

describe("trimWidgetTextEnds", () => {
  it("removes trailing whitespace and newlines from every widget", () => {
    const widgets = createInitialWidgets({ a: "Hello\n\n", b: "World " });

    expect(trimWidgetTextEnds(widgets)).toEqual({
      a: { type: "text", text: "Hello" },
      b: { type: "text", text: "World" },
    });
  });

  it("trims link urls and labels", () => {
    const widgets = setLinkWidget({}, "a", {
      type: "link",
      url: " https://expo.dev ",
      label: " Docs ",
    });

    expect(trimWidgetTextEnds(widgets)).toEqual({
      a: { type: "link", url: "https://expo.dev", label: "Docs" },
    });
  });

  it("trims YouTube urls and leaves videos untouched", () => {
    const widgets = {
      ...setVideoWidget({}, "a", { type: "video", uri: "file://clip.mp4" }),
      ...setYoutubeWidget({}, "b", {
        type: "youtube",
        url: " https://youtu.be/dQw4w9WgXcQ ",
      }),
    };

    expect(trimWidgetTextEnds(widgets)).toEqual({
      a: { type: "video", uri: "file://clip.mp4" },
      b: { type: "youtube", url: "https://youtu.be/dQw4w9WgXcQ" },
    });
  });

  it("trims Bandcamp urls", () => {
    const widgets = setBandcampWidget({}, "a", {
      type: "bandcamp",
      url: " https://artist.bandcamp.com/album/slug ",
      itemId: "42",
      itemType: "album",
    });

    expect(trimWidgetTextEnds(widgets)).toEqual({
      a: {
        type: "bandcamp",
        url: "https://artist.bandcamp.com/album/slug",
        itemId: "42",
        itemType: "album",
      },
    });
  });

  it("returns the same map when only video widgets are present", () => {
    const widgets = setVideoWidget({}, "a", {
      type: "video",
      uri: "file://clip.mp4",
    });

    expect(trimWidgetTextEnds(widgets)).toBe(widgets);
  });

  it("returns the same map when nothing needs trimming", () => {
    const widgets = {
      ...createInitialWidgets({ a: "Hello", b: "" }),
      ...setLinkWidget({}, "c", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
      }),
    };

    expect(trimWidgetTextEnds(widgets)).toBe(widgets);
  });
});

describe("removeWidget", () => {
  it("removes the widget without mutating the previous map", () => {
    const initial = createInitialWidgets({ a: "Hello", b: "World" });
    const next = removeWidget(initial, "a");

    expect(next).toEqual({ b: { type: "text", text: "World" } });
    expect(initial).toEqual({
      a: { type: "text", text: "Hello" },
      b: { type: "text", text: "World" },
    });
  });

  it("returns the same map when the widget is missing", () => {
    const initial = createInitialWidgets({ a: "Hello" });

    expect(removeWidget(initial, "missing")).toBe(initial);
  });
});
