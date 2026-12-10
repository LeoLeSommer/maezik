"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MaxContentWidth } from "@/constants/theme";
import {
  addCardToGrid,
  createInitialCards,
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
import { INITIAL_CARDS } from "@/features/home/helpers/homeSeed";
import { loadCards, saveCards } from "@/features/home/helpers/homeStorage";
import useHydrated from "@/shared/hooks/useHydrated";

type CardLayouts = Record<GridMode, GridCard[]>;

export default function useCardGrid(
  windowWidth: number,
  maxContentWidth: number = MaxContentWidth,
) {
  const hydrated = useHydrated();
  const metrics = useMemo(
    () => getGridMetrics(windowWidth, maxContentWidth),
    [maxContentWidth, windowWidth],
  );
  const mode = getGridMode(metrics.columns);
  const [layouts, setLayouts] = useState<CardLayouts>(createInitialLayouts);
  const nextId = useRef(
    getNextCardNumber([...layouts.mobile, ...layouts.desktop]),
  );
  const cards = layouts[mode];

  useEffect(() => {
    if (hydrated) {
      saveCards("mobile", layouts.mobile);
      saveCards("desktop", layouts.desktop);
    }
  }, [hydrated, layouts]);

  const layout = useMemo(
    () => resolveLayout(cards, metrics.columns),
    [cards, metrics.columns],
  );

  const addCard = useCallback(() => {
    const id = `card-${nextId.current}`;
    nextId.current += 1;

    setLayouts((current) => ({
      mobile: addCardToGrid(current.mobile, MOBILE_COLUMNS, id),
      desktop: addCardToGrid(current.desktop, DESKTOP_COLUMNS, id),
    }));

    return id;
  }, []);

  const setCardSize = useCallback(
    (cardId: string, size: CardSize) => {
      setLayouts((current) => {
        const card = current[mode].find((item) => item.id === cardId);

        if (!card || card.size === size) {
          return current;
        }

        return {
          ...current,
          [mode]: resizeCards(current[mode], cardId, size, metrics.columns),
        };
      });
    },
    [metrics.columns, mode],
  );

  const commitCards = useCallback(
    (nextCards: GridCard[]) => {
      setLayouts((current) => ({ ...current, [mode]: nextCards }));
    },
    [mode],
  );

  const removeCard = useCallback((cardId: string) => {
    setLayouts((current) => ({
      mobile: current.mobile.filter((card) => card.id !== cardId),
      desktop: current.desktop.filter((card) => card.id !== cardId),
    }));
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

function createInitialLayouts(): CardLayouts {
  return {
    mobile:
      loadCards("mobile", MOBILE_COLUMNS) ??
      createInitialCards(INITIAL_CARDS, MOBILE_COLUMNS),
    desktop:
      loadCards("desktop", DESKTOP_COLUMNS) ??
      createInitialCards(INITIAL_CARDS, DESKTOP_COLUMNS),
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
