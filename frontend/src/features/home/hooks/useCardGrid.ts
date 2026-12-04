import { useCallback, useMemo, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";

import { MaxContentWidth } from "@/constants/theme";
import {
  addCardToGrid,
  createInitialCards,
  cycleCardSize,
  getGridMetrics,
  resizeCards,
  resolveLayout,
  type GridCard,
} from "@/features/home/helpers/gridLayout";
import { INITIAL_CARDS } from "@/features/home/helpers/homeSeed";

export default function useCardGrid() {
  const { width } = useWindowDimensions();
  const metrics = useMemo(
    () => getGridMetrics(width, MaxContentWidth),
    [width],
  );
  const [cards, setCards] = useState<GridCard[]>(() =>
    createInitialCards(INITIAL_CARDS, metrics.columns),
  );
  const nextId = useRef(INITIAL_CARDS.length + 1);

  const layout = useMemo(
    () => resolveLayout(cards, metrics.columns),
    [cards, metrics.columns],
  );

  const addCard = useCallback(() => {
    const id = `card-${nextId.current}`;
    nextId.current += 1;

    setCards((current) => addCardToGrid(current, metrics.columns, id));
  }, [metrics.columns]);

  const resizeCard = useCallback(
    (cardId: string) => {
      setCards((current) => {
        const card = current.find((item) => item.id === cardId);

        if (!card) {
          return current;
        }

        return resizeCards(
          current,
          cardId,
          cycleCardSize(card.size),
          metrics.columns,
        );
      });
    },
    [metrics.columns],
  );

  const commitCards = useCallback((nextCards: GridCard[]) => {
    setCards(nextCards);
  }, []);

  return {
    cards,
    metrics,
    layout,
    addCard,
    resizeCard,
    commitCards,
  };
}
