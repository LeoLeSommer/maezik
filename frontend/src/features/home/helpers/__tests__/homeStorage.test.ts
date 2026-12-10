import type { GridCard } from "@/features/home/helpers/gridLayout";
import {
  HOME_CARDS_MODE_STORAGE_KEYS,
  HOME_CARDS_STORAGE_KEY,
  HOME_PROFILE_STORAGE_KEY,
  HOME_WIDGETS_STORAGE_KEY,
  loadCards,
  loadLegacyProfile,
  loadProfile,
  loadWidgets,
  saveCards,
  saveProfile,
  saveWidgets,
} from "@/features/home/helpers/homeStorage";
import type { ProfileData } from "@/features/home/helpers/profile";
import type { WidgetMap } from "@/features/home/widgets/types";

function installStorage(): Map<string, string> {
  const store = new Map<string, string>();

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
  });

  return store;
}

function card(
  id: string,
  size: GridCard["size"],
  x: number,
  y: number,
): GridCard {
  return { id, size, x, y };
}

describe("home storage", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "localStorage");
  });

  it("returns null when no state was saved", () => {
    installStorage();

    expect(loadCards("mobile", 4)).toBeNull();
    expect(loadCards("desktop", 8)).toBeNull();
    expect(loadWidgets()).toBeNull();
    expect(loadProfile()).toBeNull();
    expect(loadLegacyProfile()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    Reflect.deleteProperty(globalThis, "localStorage");

    expect(() =>
      saveCards("mobile", [card("card-1", "2x2", 0, 0)]),
    ).not.toThrow();
    expect(() => saveWidgets({})).not.toThrow();
    expect(() => saveProfile({ name: "", description: "" })).not.toThrow();
    expect(loadCards("mobile", 4)).toBeNull();
    expect(loadCards("desktop", 8)).toBeNull();
    expect(loadWidgets()).toBeNull();
    expect(loadProfile()).toBeNull();
  });

  it("round-trips one card grid per mode", () => {
    installStorage();
    const mobileCards = [
      card("card-1", "2x2", 0, 0),
      card("card-2", "2x2", 2, 0),
    ];
    const desktopCards = [
      card("card-1", "4x2", 0, 0),
      card("card-2", "2x2", 4, 0),
    ];

    saveCards("mobile", mobileCards);
    saveCards("desktop", desktopCards);

    expect(loadCards("mobile", 4)).toEqual(mobileCards);
    expect(loadCards("desktop", 8)).toEqual(desktopCards);
  });

  it("clamps stored cards to the current column count", () => {
    installStorage();

    saveCards("mobile", [card("card-1", "2x2", 6, 0)]);

    expect(loadCards("mobile", 4)).toEqual([card("card-1", "2x2", 2, 0)]);
    expect(loadCards("desktop", 8)).toBeNull();
  });

  it("migrates the legacy card grid into both modes", () => {
    const store = installStorage();

    store.set(
      HOME_CARDS_STORAGE_KEY,
      JSON.stringify([card("card-1", "2x2", 6, 0)]),
    );

    expect(loadCards("mobile", 4)).toEqual([card("card-1", "2x2", 2, 0)]);
    expect(loadCards("desktop", 8)).toEqual([card("card-1", "2x2", 6, 0)]);
  });

  it("prefers the mode layout over the legacy card grid", () => {
    const store = installStorage();

    store.set(
      HOME_CARDS_STORAGE_KEY,
      JSON.stringify([card("card-1", "2x2", 6, 0)]),
    );
    store.set(
      HOME_CARDS_MODE_STORAGE_KEYS.mobile,
      JSON.stringify([card("card-1", "1x1", 0, 0)]),
    );

    expect(loadCards("mobile", 4)).toEqual([card("card-1", "1x1", 0, 0)]);
    expect(loadCards("desktop", 8)).toEqual([card("card-1", "2x2", 6, 0)]);
  });

  it("ignores malformed cards", () => {
    const store = installStorage();

    store.set(
      HOME_CARDS_MODE_STORAGE_KEYS.mobile,
      JSON.stringify([{ id: "card-1", size: "3x3", x: 0, y: 0 }]),
    );
    expect(loadCards("mobile", 4)).toBeNull();

    store.set(HOME_CARDS_MODE_STORAGE_KEYS.mobile, "{not json");
    expect(loadCards("mobile", 4)).toBeNull();
  });

  it("round-trips widgets", () => {
    installStorage();
    const widgets: WidgetMap = {
      "card-1": { type: "text", text: "Bienvenue" },
      "card-2": {
        type: "link",
        url: "https://expo.dev",
        label: "Expo",
        image: {
          uri: "file://icon.png",
          scale: 1.5,
          offsetX: -2,
          offsetY: 4,
        },
      },
      "card-3": { type: "video", uri: "file://clip.mp4" },
      "card-4": { type: "youtube", url: "https://youtu.be/dQw4w9WgXcQ" },
      "card-5": {
        type: "bandcamp",
        url: "https://postcanem.bandcamp.com/album/post-canem-mixtape",
        itemId: "2267467465",
        itemType: "album",
      },
    };

    saveWidgets(widgets);

    expect(loadWidgets()).toEqual(widgets);
  });

  it("ignores malformed widgets", () => {
    const store = installStorage();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({ "card-1": { type: "link", url: "https://expo.dev" } }),
    );

    expect(loadWidgets()).toBeNull();
  });

  it("ignores widget types inherited from the object prototype", () => {
    const store = installStorage();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({ "card-1": { type: "toString" } }),
    );

    expect(loadWidgets()).toBeNull();
  });

  it("ignores malformed video and YouTube widgets", () => {
    const store = installStorage();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({ "card-1": { type: "video" } }),
    );
    expect(loadWidgets()).toBeNull();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({ "card-1": { type: "youtube", url: 42 } }),
    );
    expect(loadWidgets()).toBeNull();
  });

  it("ignores malformed Bandcamp widgets", () => {
    const store = installStorage();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({
        "card-1": {
          type: "bandcamp",
          url: "https://artist.bandcamp.com/album/slug",
        },
      }),
    );
    expect(loadWidgets()).toBeNull();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({
        "card-1": {
          type: "bandcamp",
          url: "https://artist.bandcamp.com/album/slug",
          itemId: 42,
          itemType: "album",
        },
      }),
    );
    expect(loadWidgets()).toBeNull();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({
        "card-1": {
          type: "bandcamp",
          url: "https://artist.bandcamp.com/album/slug",
          itemId: "42",
          itemType: "playlist",
        },
      }),
    );
    expect(loadWidgets()).toBeNull();
  });

  it("skips a legacy profile widget when loading widgets", () => {
    const store = installStorage();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({
        "card-1": { type: "profile", name: "Léa", description: "Hi" },
        "card-2": { type: "text", text: "Hello" },
      }),
    );

    expect(loadWidgets()).toEqual({
      "card-2": { type: "text", text: "Hello" },
    });
  });

  it("round-trips the profile", () => {
    installStorage();
    const profile: ProfileData = {
      name: "Léa",
      description: "Designer",
      avatar: {
        uri: "file:///documents/images/avatar.jpg",
        scale: 1.2,
        offsetX: 0.1,
        offsetY: -0.2,
        aspectRatio: 0.75,
      },
    };

    saveProfile(profile);

    expect(loadProfile()).toEqual(profile);
  });

  it("ignores a malformed profile", () => {
    const store = installStorage();

    store.set(HOME_PROFILE_STORAGE_KEY, JSON.stringify({ name: "Léa" }));
    expect(loadProfile()).toBeNull();

    store.set(
      HOME_PROFILE_STORAGE_KEY,
      JSON.stringify({
        name: "Léa",
        description: "Hi",
        avatar: {
          uri: "file:///avatar.jpg",
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          aspectRatio: 0,
        },
      }),
    );
    expect(loadProfile()).toBeNull();
  });

  it("migrates the legacy profile widget", () => {
    const store = installStorage();
    const avatar = {
      uri: "file:///avatar.jpg",
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({
        "card-1": { type: "text", text: "Hello" },
        "card-2": {
          type: "profile",
          name: "Léa",
          description: "Designer",
          avatar,
        },
      }),
    );

    expect(loadLegacyProfile()).toEqual({
      name: "Léa",
      description: "Designer",
      avatar,
    });
  });

  it("ignores a malformed legacy profile widget", () => {
    const store = installStorage();

    store.set(
      HOME_WIDGETS_STORAGE_KEY,
      JSON.stringify({
        "card-1": { type: "profile", name: 42, description: "Hi" },
      }),
    );

    expect(loadLegacyProfile()).toBeNull();
  });
});
