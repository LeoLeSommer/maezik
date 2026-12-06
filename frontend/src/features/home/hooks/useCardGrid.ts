"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MaxContentWidth } from "@/constants/theme";
import {
  addCardToGrid,
  createInitialCards,
  getGridMetrics,
  resizeCards,
  resolveLayout,
  type CardSize,
  type GridCard,
} from "@/features/home/helpers/gridLayout";
import { INITIAL_CARDS } from "@/features/home/helpers/homeSeed";
import { loadCards, saveCards } from "@/features/home/helpers/homeStorage";
import useHydrated from "@/shared/hooks/useHydrated";

export default function useCardGrid(
  windowWidth: number,
  maxContentWidth: number = MaxContentWidth,
) {
  const hydrated = useHydrated();
  const metrics = useMemo(
    () => getGridMetrics(windowWidth, maxContentWidth),
    [maxContentWidth, windowWidth],
  );
  const [cards, setCards] = useState<GridCard[]>(() => {
    const stored = loadCards(metrics.columns);

    return stored ?? createInitialCards(INITIAL_CARDS, metrics.columns);
  });
  const nextId = useRef(getNextCardNumber(cards));

  useEffect(() => {
    if (hydrated) {
      saveCards(cards);
    }
  }, [cards, hydrated]);

  const layout = useMemo(
    () => resolveLayout(cards, metrics.columns),
    [cards, metrics.columns],
  );

  const addCard = useCallback(() => {
    const id = `card-${nextId.current}`;
    nextId.current += 1;

    setCards((current) => addCardToGrid(current, metrics.columns, id));

    return id;
  }, [metrics.columns]);

  const setCardSize = useCallback(
    (cardId: string, size: CardSize) => {
      setCards((current) => {
        const card = current.find((item) => item.id === cardId);

        if (!card || card.size === size) {
          return current;
        }

        return resizeCards(current, cardId, size, metrics.columns);
      });
    },
    [metrics.columns],
  );

  const commitCards = useCallback((nextCards: GridCard[]) => {
    setCards(nextCards);
  }, []);

  const removeCard = useCallback((cardId: string) => {
    setCards((current) => current.filter((card) => card.id !== cardId));
  }, []);

  return {
    cards,
    metrics,
    layout,
    isReady: hydrated,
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
