"use client";

import { useCallback, useMemo } from "react";

import {
  addCardToGrid,
  createLayoutFromWidgets,
  DESKTOP_COLUMNS,
  getGridMetrics,
  getGridMode,
  MOBILE_COLUMNS,
  resizeCards,
  resolveLayout,
  type CardSize,
  type GridCard,
  type GridMode,
} from "@/features/home/helpers/gridLayout";
import { MAX_CONTENT_WIDTH } from "@/features/home/helpers/homeLayout";
import { usePageDocument } from "@/shared/page/PageDocumentProvider";
import type { PageDocument, PageLayouts } from "@/shared/page/types";

function getStoredCards(
  layouts: PageLayouts,
  mode: GridMode,
): GridCard[] | null {
  return mode === "mobile" ? layouts.mobile : layouts.desktop;
}

function withModeCards(
  layouts: PageLayouts,
  mode: GridMode,
  cards: GridCard[],
): PageLayouts {
  return mode === "mobile"
    ? { ...layouts, mobile: cards }
    : { ...layouts, desktop: cards };
}

function getDisplayCards(
  document: PageDocument,
  mode: GridMode,
  columns: number,
): GridCard[] {
  const stored = getStoredCards(document.layouts, mode);

  if (stored) {
    return stored;
  }

  const otherMode: GridMode = mode === "mobile" ? "desktop" : "mobile";

  return createLayoutFromWidgets(
    Object.keys(document.widgets),
    getStoredCards(document.layouts, otherMode),
    columns,
  );
}

export default function useCardGrid(
  windowWidth: number,
  maxContentWidth: number = MAX_CONTENT_WIDTH,
) {
  const { document, update } = usePageDocument();
  const metrics = useMemo(
    () => getGridMetrics(windowWidth, maxContentWidth),
    [maxContentWidth, windowWidth],
  );
  const mode = getGridMode(metrics.columns);
  const cards = useMemo(
    () => getDisplayCards(document, mode, metrics.columns),
    [document, metrics.columns, mode],
  );
  const layout = useMemo(
    () => resolveLayout(cards, metrics.columns),
    [cards, metrics.columns],
  );

  const addCard = useCallback(() => {
    let id = "";

    update((current) => {
      id = `card-${getNextCardNumber([
        ...Object.keys(current.widgets),
        ...(current.layouts.mobile ?? []).map((card) => card.id),
        ...(current.layouts.desktop ?? []).map((card) => card.id),
      ])}`;

      const currentCards = getDisplayCards(current, mode, metrics.columns);
      const nextCurrent = addCardToGrid(currentCards, metrics.columns, id);
      const mobile =
        mode === "mobile"
          ? nextCurrent
          : current.layouts.mobile
            ? addCardToGrid(current.layouts.mobile, MOBILE_COLUMNS, id)
            : null;
      const desktop =
        mode === "desktop"
          ? nextCurrent
          : current.layouts.desktop
            ? addCardToGrid(current.layouts.desktop, DESKTOP_COLUMNS, id)
            : null;

      return { ...current, layouts: { mobile, desktop } };
    });

    return id;
  }, [metrics.columns, mode, update]);

  const setCardSize = useCallback(
    (cardId: string, size: CardSize) => {
      update((current) => {
        const currentCards = getDisplayCards(current, mode, metrics.columns);
        const card = currentCards.find((item) => item.id === cardId);

        if (!card || card.size === size) {
          return current;
        }

        return {
          ...current,
          layouts: withModeCards(
            current.layouts,
            mode,
            resizeCards(currentCards, cardId, size, metrics.columns),
          ),
        };
      });
    },
    [metrics.columns, mode, update],
  );

  const commitCards = useCallback(
    (nextCards: GridCard[]) => {
      update((current) => {
        const currentCards = getDisplayCards(current, mode, metrics.columns);

        if (cardsEqual(currentCards, nextCards)) {
          return current;
        }

        return {
          ...current,
          layouts: withModeCards(current.layouts, mode, nextCards),
        };
      });
    },
    [metrics.columns, mode, update],
  );

  const removeCard = useCallback(
    (cardId: string) => {
      update((current) => {
        const mobile = current.layouts.mobile
          ? current.layouts.mobile.filter((card) => card.id !== cardId)
          : null;
        const desktop = current.layouts.desktop
          ? current.layouts.desktop.filter((card) => card.id !== cardId)
          : null;

        return { ...current, layouts: { mobile, desktop } };
      });
    },
    [update],
  );

  return {
    cards,
    metrics,
    layout,
    addCard,
    setCardSize,
    commitCards,
    removeCard,
  };
}

function cardsEqual(first: readonly GridCard[], second: readonly GridCard[]) {
  if (first.length !== second.length) {
    return false;
  }

  return first.every((card, index) => {
    const other = second[index];

    return (
      card.id === other.id &&
      card.size === other.size &&
      card.x === other.x &&
      card.y === other.y
    );
  });
}

function getNextCardNumber(ids: readonly string[]): number {
  let next = 1;

  for (const id of ids) {
    const match = /^card-(\d+)$/.exec(id);

    if (match) {
      next = Math.max(next, Number.parseInt(match[1], 10) + 1);
    }
  }

  return next;
}
