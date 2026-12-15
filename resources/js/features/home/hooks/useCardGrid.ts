"use client";

import { useCallback, useMemo } from "react";

import {
  addCardToGrid,
  DESKTOP_COLUMNS,
  getGridMetrics,
  getGridMode,
  MOBILE_COLUMNS,
  resizeCards,
  resolveLayout,
  type CardSize,
  type GridCard,
} from "@/features/home/helpers/gridLayout";
import { MAX_CONTENT_WIDTH } from "@/features/home/helpers/homeLayout";
import { usePageDocument } from "@/shared/page/PageDocumentProvider";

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
  const layouts = document.layouts;
  const cards = layouts[mode];
  const layout = useMemo(
    () => resolveLayout(cards, metrics.columns),
    [cards, metrics.columns],
  );

  const addCard = useCallback(() => {
    let id = "";

    update((current) => {
      id = `card-${getNextCardNumber([
        ...current.layouts.mobile,
        ...current.layouts.desktop,
      ])}`;

      return {
        ...current,
        layouts: {
          mobile: addCardToGrid(current.layouts.mobile, MOBILE_COLUMNS, id),
          desktop: addCardToGrid(current.layouts.desktop, DESKTOP_COLUMNS, id),
        },
      };
    });

    return id;
  }, [update]);

  const setCardSize = useCallback(
    (cardId: string, size: CardSize) => {
      update((current) => {
        const card = current.layouts[mode].find((item) => item.id === cardId);

        if (!card || card.size === size) {
          return current;
        }

        return {
          ...current,
          layouts: {
            ...current.layouts,
            [mode]: resizeCards(
              current.layouts[mode],
              cardId,
              size,
              metrics.columns,
            ),
          },
        };
      });
    },
    [metrics.columns, mode, update],
  );

  const commitCards = useCallback(
    (nextCards: GridCard[]) => {
      update((current) => ({
        ...current,
        layouts: { ...current.layouts, [mode]: nextCards },
      }));
    },
    [mode, update],
  );

  const removeCard = useCallback(
    (cardId: string) => {
      update((current) => ({
        ...current,
        layouts: {
          mobile: current.layouts.mobile.filter((card) => card.id !== cardId),
          desktop: current.layouts.desktop.filter((card) => card.id !== cardId),
        },
      }));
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

function getNextCardNumber(cards: readonly GridCard[]): number {
  let next = 1;

  for (const card of cards) {
    const match = /^card-(\d+)$/.exec(card.id);

    if (match) {
      next = Math.max(next, Number.parseInt(match[1], 10) + 1);
    }
  }

  return next;
}
