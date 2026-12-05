import type { GridCard } from "@/features/home/helpers/gridLayout";
import {
  HOME_CARDS_STORAGE_KEY,
  HOME_WIDGETS_STORAGE_KEY,
  loadCards,
  loadWidgets,
  saveCards,
  saveWidgets,
} from "@/features/home/helpers/homeStorage";
import type { WidgetMap } from "@/features/home/helpers/widgets";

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

    expect(loadCards(4)).toBeNull();
    expect(loadWidgets()).toBeNull();
  });

  it("does nothing when localStorage is unavailable", () => {
    Reflect.deleteProperty(globalThis, "localStorage");

    expect(() => saveCards([card("card-1", "2x2", 0, 0)])).not.toThrow();
    expect(() => saveWidgets({})).not.toThrow();
    expect(loadCards(4)).toBeNull();
    expect(loadWidgets()).toBeNull();
  });

  it("round-trips the card grid", () => {
    installStorage();
    const cards = [card("card-1", "2x2", 0, 0), card("card-2", "4x2", 2, 0)];

    saveCards(cards);

    expect(loadCards(8)).toEqual(cards);
  });

  it("clamps stored cards to the current column count", () => {
    installStorage();

    saveCards([card("card-1", "2x2", 6, 0)]);

    expect(loadCards(4)).toEqual([card("card-1", "2x2", 2, 0)]);
  });

  it("ignores malformed cards", () => {
    const store = installStorage();

    store.set(
      HOME_CARDS_STORAGE_KEY,
      JSON.stringify([{ id: "card-1", size: "3x3", x: 0, y: 0 }]),
    );
    expect(loadCards(4)).toBeNull();

    store.set(HOME_CARDS_STORAGE_KEY, "{not json");
    expect(loadCards(4)).toBeNull();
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
});
