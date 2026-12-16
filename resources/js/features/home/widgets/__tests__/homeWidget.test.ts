import {
  createInitialWidgets,
  EMPTY_TEXT_WIDGET,
  getWidget,
  normalizeWidgets,
  removeWidget,
  updateWidget,
} from "@/features/home/widgets/homeWidget";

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

describe("updateWidget", () => {
  it("adds a widget for a new card", () => {
    expect(
      updateWidget({}, "card-1", { type: "text", text: "Bonjour" }),
    ).toEqual({
      "card-1": { type: "text", text: "Bonjour" },
    });
  });

  it("replaces the widget without mutating the previous map", () => {
    const initial = createInitialWidgets({ a: "Old" });
    const next = updateWidget(initial, "a", { type: "text", text: "New" });

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({ type: "text", text: "New" });
    expect(initial.a).toEqual({ type: "text", text: "Old" });
  });

  it("returns the same map when a text widget is unchanged", () => {
    const initial = createInitialWidgets({ a: "Same" });

    expect(updateWidget(initial, "a", { type: "text", text: "Same" })).toBe(
      initial,
    );
  });

  it("returns the same map when a link widget is unchanged", () => {
    const initial = updateWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
    });

    expect(
      updateWidget(initial, "a", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
      }),
    ).toBe(initial);
  });

  it("updates the link image without changing the link", () => {
    const initial = updateWidget({}, "a", {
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
    const next = updateWidget(initial, "a", {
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
    const initial = updateWidget({}, "a", {
      type: "link",
      url: "https://expo.dev",
      label: "Expo",
      image,
    });

    expect(
      updateWidget(initial, "a", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
        image: { ...image },
      }),
    ).toBe(initial);
  });

  it("clears the image when it is omitted", () => {
    const initial = updateWidget({}, "a", {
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
    const next = updateWidget(initial, "a", {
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

  it("returns the same map when a video widget is unchanged", () => {
    const initial = updateWidget({}, "a", {
      type: "video",
      uri: "file://clip.mp4",
    });

    expect(
      updateWidget(initial, "a", { type: "video", uri: "file://clip.mp4" }),
    ).toBe(initial);
  });

  it("replaces the video without mutating the previous map", () => {
    const initial = updateWidget({}, "a", {
      type: "video",
      uri: "file://first.mp4",
    });
    const next = updateWidget(initial, "a", {
      type: "video",
      uri: "file://second.mp4",
    });

    expect(next).not.toBe(initial);
    expect(initial.a).toEqual({ type: "video", uri: "file://first.mp4" });
    expect(next.a).toEqual({ type: "video", uri: "file://second.mp4" });
  });

  it("updates the video loop option", () => {
    const initial = updateWidget({}, "a", {
      type: "video",
      uri: "file://clip.mp4",
      loop: false,
    });
    const next = updateWidget(initial, "a", {
      type: "video",
      uri: "file://clip.mp4",
      loop: true,
    });

    expect(next).not.toBe(initial);
    expect(next.a).toEqual({
      type: "video",
      uri: "file://clip.mp4",
      loop: true,
    });
  });

  it("returns the same map when a YouTube widget is unchanged", () => {
    const initial = updateWidget({}, "a", {
      type: "youtube",
      url: "https://youtu.be/dQw4w9WgXcQ",
    });

    expect(
      updateWidget(initial, "a", {
        type: "youtube",
        url: "https://youtu.be/dQw4w9WgXcQ",
      }),
    ).toBe(initial);
  });

  it("returns the same map when a Bandcamp widget is unchanged", () => {
    const initial = updateWidget({}, "a", {
      type: "bandcamp",
      url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
      itemId: "2267467465",
      itemType: "album",
    });

    expect(
      updateWidget(initial, "a", {
        type: "bandcamp",
        url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
        itemId: "2267467465",
        itemType: "album",
      }),
    ).toBe(initial);
  });

  it("replaces the Bandcamp item without mutating the previous map", () => {
    const initial = updateWidget({}, "a", {
      type: "bandcamp",
      url: "https://artist.bandcamp.com/album/first",
      itemId: "1",
      itemType: "album",
    });
    const next = updateWidget(initial, "a", {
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

describe("normalizeWidgets", () => {
  it("removes trailing whitespace from text widgets", () => {
    const widgets = createInitialWidgets({ a: "Hello\n\n", b: "World " });

    expect(normalizeWidgets(widgets)).toEqual({
      a: { type: "text", text: "Hello" },
      b: { type: "text", text: "World" },
    });
  });

  it("trims link urls and labels", () => {
    const widgets = updateWidget({}, "a", {
      type: "link",
      url: " https://expo.dev ",
      label: " Docs ",
    });

    expect(normalizeWidgets(widgets)).toEqual({
      a: { type: "link", url: "https://expo.dev", label: "Docs" },
    });
  });

  it("trims YouTube urls and leaves videos untouched", () => {
    const widgets = {
      ...updateWidget({}, "a", { type: "video", uri: "file://clip.mp4" }),
      ...updateWidget({}, "b", {
        type: "youtube",
        url: " https://youtu.be/dQw4w9WgXcQ ",
      }),
    };

    expect(normalizeWidgets(widgets)).toEqual({
      a: { type: "video", uri: "file://clip.mp4" },
      b: { type: "youtube", url: "https://youtu.be/dQw4w9WgXcQ" },
    });
  });

  it("trims Bandcamp urls", () => {
    const widgets = updateWidget({}, "a", {
      type: "bandcamp",
      url: " https://artist.bandcamp.com/album/slug ",
      itemId: "42",
      itemType: "album",
    });

    expect(normalizeWidgets(widgets)).toEqual({
      a: {
        type: "bandcamp",
        url: "https://artist.bandcamp.com/album/slug",
        itemId: "42",
        itemType: "album",
      },
    });
  });

  it("returns the same map when only video widgets are present", () => {
    const widgets = updateWidget({}, "a", {
      type: "video",
      uri: "file://clip.mp4",
    });

    expect(normalizeWidgets(widgets)).toBe(widgets);
  });

  it("returns the same map when nothing needs trimming", () => {
    const widgets = {
      ...createInitialWidgets({ a: "Hello", b: "" }),
      ...updateWidget({}, "c", {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
      }),
    };

    expect(normalizeWidgets(widgets)).toBe(widgets);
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
