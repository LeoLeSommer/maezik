import {
  CARD_SIZES,
  normalizeCards,
  type GridCard,
} from "@/features/home/helpers/gridLayout";
import type {
  HomeWidget,
  LinkWidgetImage,
  WidgetMap,
} from "@/features/home/helpers/widgets";

export const HOME_CARDS_STORAGE_KEY = "moazik.home.cards";
export const HOME_WIDGETS_STORAGE_KEY = "moazik.home.widgets";

type LocalStorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

const CARD_SIZE_SET: ReadonlySet<string> = new Set(CARD_SIZES);

export function loadCards(columns: number): GridCard[] | null {
  const value = readJson(HOME_CARDS_STORAGE_KEY);

  if (!Array.isArray(value) || !value.every(isGridCard)) {
    return null;
  }

  return normalizeCards(value, columns);
}

export function saveCards(cards: readonly GridCard[]): void {
  writeJson(HOME_CARDS_STORAGE_KEY, cards);
}

export function loadWidgets(): WidgetMap | null {
  const value = readJson(HOME_WIDGETS_STORAGE_KEY);

  if (!isRecord(value)) {
    return null;
  }

  const widgets: WidgetMap = {};

  for (const [cardId, widget] of Object.entries(value)) {
    if (!isWidget(widget)) {
      return null;
    }

    widgets[cardId] = widget;
  }

  return widgets;
}

export function saveWidgets(widgets: WidgetMap): void {
  writeJson(HOME_WIDGETS_STORAGE_KEY, widgets);
}

function getLocalStorage(): LocalStorageLike | null {
  return (
    (globalThis as { localStorage?: LocalStorageLike }).localStorage ?? null
  );
}

function readJson(key: string): unknown {
  const storage = getLocalStorage();

  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(key);

    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  const storage = getLocalStorage();

  if (!storage) {
    return;
  }

  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Best effort: quota or private-mode failures must not break the UI.
  }
}

function isGridCard(value: unknown): value is GridCard {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id !== "" &&
    typeof value.size === "string" &&
    CARD_SIZE_SET.has(value.size) &&
    isNonNegativeInteger(value.x) &&
    isNonNegativeInteger(value.y)
  );
}

function isWidget(value: unknown): value is HomeWidget {
  if (!isRecord(value)) {
    return false;
  }

  if (value.type === "text") {
    return typeof value.text === "string";
  }

  if (value.type === "link") {
    return (
      typeof value.url === "string" &&
      typeof value.label === "string" &&
      (value.image === undefined || isLinkImage(value.image))
    );
  }

  if (value.type === "video") {
    return typeof value.uri === "string";
  }

  if (value.type === "youtube") {
    return typeof value.url === "string";
  }

  return false;
}

function isLinkImage(value: unknown): value is LinkWidgetImage {
  return (
    isRecord(value) &&
    typeof value.uri === "string" &&
    Number.isFinite(value.scale) &&
    Number.isFinite(value.offsetX) &&
    Number.isFinite(value.offsetY)
  );
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
