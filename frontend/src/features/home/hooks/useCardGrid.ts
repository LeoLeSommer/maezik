import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";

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

export default function useCardGrid(maxContentWidth: number = MaxContentWidth) {
  const { width } = useWindowDimensions();
  const metrics = useMemo(
    () => getGridMetrics(width, maxContentWidth),
    [maxContentWidth, width],
  );
  const [cards, setCards] = useState<GridCard[]>(() => {
    const stored = loadCards(metrics.columns);

    return stored ?? createInitialCards(INITIAL_CARDS, metrics.columns);
  });
  const nextId = useRef(getNextCardNumber(cards));

  useEffect(() => {
    saveCards(cards);
  }, [cards]);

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
