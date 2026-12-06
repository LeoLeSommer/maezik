"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import {
  getCardRect,
  moveCards,
  resolveLayout,
  resolveTargetCell,
  type CardSize,
  type GridCard,
  type GridLayout,
  type GridMetrics,
  type Rect,
} from "@/features/home/helpers/gridLayout";

const LONG_PRESS_MS = 220;
const LIFT_SCALE = 1.04;
const MOVE_CANCEL_THRESHOLD = 6;

export type DragSession = {
  activeId: string;
  targetX: number;
  targetY: number;
  card: GridCard;
  originRect: Rect;
  previewLayout: GridLayout;
  previewRect: Rect;
};

export type DragOverlay = {
  card: GridCard;
  rect: Rect;
  x: number;
  y: number;
  scale: number;
};

export type GridPointerHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onLostPointerCapture: (event: ReactPointerEvent<HTMLDivElement>) => void;
};

type Point = {
  x: number;
  y: number;
};

type UseGridDragArgs = {
  cards: GridCard[];
  metrics: GridMetrics;
  layout: GridLayout;
  scrollRef: RefObject<HTMLDivElement | null>;
  gridOffsetX: number;
  gridOffsetY: number;
  onCommitCards: (cards: GridCard[]) => void;
};

export default function useGridDrag({
  cards,
  metrics,
  layout,
  scrollRef,
  gridOffsetX,
  gridOffsetY,
  onCommitCards,
}: UseGridDragArgs) {
  const [session, setSession] = useState<DragSession | null>(null);
  const [overlay, setOverlay] = useState<DragOverlay | null>(null);
  const sessionRef = useRef<DragSession | null>(null);
  const cardsRef = useRef(cards);
  const metricsRef = useRef(metrics);
  const layoutRef = useRef(layout);
  const commitRef = useRef(onCommitCards);
  const offsetsRef = useRef({ x: gridOffsetX, y: gridOffsetY });
  const previewCardsRef = useRef<GridCard[] | null>(null);
  const pointerRef = useRef<Point>({ x: 0, y: 0 });
  const pressStartRef = useRef<Point>({ x: 0, y: 0 });
  const grabRef = useRef<Point>({ x: 0, y: 0 });
  const pointerIdRef = useRef<number | null>(null);
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStartedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const scrollRectRef = useRef<DOMRect | null>(null);
  const activeSpanRef = useRef(1);

  useEffect(() => {
    cardsRef.current = cards;
    metricsRef.current = metrics;
    layoutRef.current = layout;
    commitRef.current = onCommitCards;
    offsetsRef.current = { x: gridOffsetX, y: gridOffsetY };
  }, [cards, gridOffsetX, gridOffsetY, layout, metrics, onCommitCards]);

  const clearLongPress = useCallback(() => {
    if (longPressRef.current !== null) {
      clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  }, []);

  const beginDrag = useCallback((cardId: string) => {
    if (sessionRef.current) {
      return;
    }

    const currentCards = cardsRef.current;
    const currentMetrics = metricsRef.current;
    const card = currentCards.find((item) => item.id === cardId);
    const placement = layoutRef.current.placements.find(
      (item) => item.id === cardId,
    );

    if (!card || !placement) {
      return;
    }

    const originRect = getCardRect(placement, currentMetrics);
    const previewLayout = resolveLayout(
      currentCards,
      currentMetrics.columns,
      cardId,
    );
    const previewPlacement = previewLayout.placements.find(
      (item) => item.id === cardId,
    );

    if (!previewPlacement) {
      return;
    }

    const nextSession: DragSession = {
      activeId: cardId,
      targetX: card.x,
      targetY: card.y,
      card,
      originRect,
      previewLayout,
      previewRect: getCardRect(previewPlacement, currentMetrics),
    };

    dragStartedRef.current = true;
    sessionRef.current = nextSession;
    setSession(nextSession);
    setOverlay({
      card,
      rect: originRect,
      x: pointerRef.current.x - grabRef.current.x,
      y: pointerRef.current.y - grabRef.current.y,
      scale: LIFT_SCALE,
    });
  }, []);

  const refreshTarget = useCallback(() => {
    const current = sessionRef.current;
    const element = scrollRef.current;

    if (!current || !element) {
      return;
    }

    const scrollRect = scrollRectRef.current ?? element.getBoundingClientRect();
    const offsets = offsetsRef.current;
    const cell = resolveTargetCell(
      pointerRef.current.x - scrollRect.left - offsets.x,
      pointerRef.current.y - scrollRect.top + element.scrollTop - offsets.y,
      grabRef.current.x,
      grabRef.current.y,
      metricsRef.current.cellSize,
      metricsRef.current.gap,
      metricsRef.current.padding,
      metricsRef.current.columns,
      activeSpanRef.current,
    );

    if (cell.x === current.targetX && cell.y === current.targetY) {
      return;
    }

    const nextCards = moveCards(
      cardsRef.current,
      current.activeId,
      cell.x,
      cell.y,
      metricsRef.current.columns,
    );
    const previewLayout = resolveLayout(
      nextCards,
      metricsRef.current.columns,
      current.activeId,
    );
    const previewPlacement = previewLayout.placements.find(
      (placement) => placement.id === current.activeId,
    );

    if (!previewPlacement) {
      return;
    }

    previewCardsRef.current = nextCards;

    const nextSession: DragSession = {
      ...current,
      targetX: cell.x,
      targetY: cell.y,
      previewLayout,
      previewRect: getCardRect(previewPlacement, metricsRef.current),
    };

    sessionRef.current = nextSession;
    setSession(nextSession);
  }, [scrollRef]);

  const updateOverlay = useCallback(() => {
    setOverlay((current) =>
      current
        ? {
            ...current,
            x: pointerRef.current.x - grabRef.current.x,
            y: pointerRef.current.y - grabRef.current.y,
          }
        : current,
    );
  }, []);

  const scheduleFrame = useCallback(() => {
    if (frameRef.current !== null) {
      return;
    }

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      updateOverlay();
      refreshTarget();
    });
  }, [refreshTarget, updateOverlay]);

  const finishDrag = useCallback(
    (commit: boolean) => {
      clearLongPress();

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }

      if (commit && previewCardsRef.current) {
        commitRef.current(previewCardsRef.current);
      }

      if (commit) {
        suppressClickRef.current = true;
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }

      pointerIdRef.current = null;
      dragStartedRef.current = false;
      previewCardsRef.current = null;
      sessionRef.current = null;
      scrollRectRef.current = null;
      setSession(null);
      setOverlay(null);
    },
    [clearLongPress],
  );

  const cancelDrag = useCallback(() => {
    finishDrag(false);
  }, [finishDrag]);

  const getPointerHandlers = useCallback(
    (cardId: string, size: CardSize): GridPointerHandlers => ({
      onPointerDown: (event) => {
        if (sessionRef.current) {
          return;
        }

        if (event.pointerType === "mouse" && event.button !== 0) {
          return;
        }

        const target = event.target as HTMLElement | null;

        if (
          target?.closest(
            "input, textarea, button, a, [contenteditable='true']",
          )
        ) {
          return;
        }

        const element = event.currentTarget;
        const rect = element.getBoundingClientRect();

        pointerRef.current = { x: event.clientX, y: event.clientY };
        pressStartRef.current = { x: event.clientX, y: event.clientY };
        grabRef.current = {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        };
        pointerIdRef.current = event.pointerId;
        activeSpanRef.current = Number.parseInt(size, 10);
        scrollRectRef.current =
          scrollRef.current?.getBoundingClientRect() ?? null;

        try {
          element.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is best effort.
        }

        clearLongPress();

        if (event.pointerType !== "mouse") {
          longPressRef.current = setTimeout(() => {
            longPressRef.current = null;
            beginDrag(cardId);
          }, LONG_PRESS_MS);
        }
      },
      onPointerMove: (event) => {
        if (pointerIdRef.current !== event.pointerId) {
          return;
        }

        pointerRef.current = { x: event.clientX, y: event.clientY };

        if (!dragStartedRef.current) {
          const deltaX = event.clientX - pressStartRef.current.x;
          const deltaY = event.clientY - pressStartRef.current.y;

          if (Math.hypot(deltaX, deltaY) <= MOVE_CANCEL_THRESHOLD) {
            return;
          }

          if (event.pointerType === "mouse") {
            beginDrag(cardId);
            event.preventDefault();
            scheduleFrame();
            return;
          }

          clearLongPress();
          pointerIdRef.current = null;

          try {
            event.currentTarget.releasePointerCapture(event.pointerId);
          } catch {
            // The pointer may already be released.
          }

          return;
        }

        event.preventDefault();
        scheduleFrame();
      },
      onPointerUp: (event) => {
        if (pointerIdRef.current !== event.pointerId) {
          return;
        }

        clearLongPress();

        if (dragStartedRef.current) {
          finishDrag(true);
        }

        pointerIdRef.current = null;

        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // The pointer may already be released.
        }
      },
      onPointerCancel: (event) => {
        if (pointerIdRef.current !== event.pointerId) {
          return;
        }

        finishDrag(false);
      },
      onLostPointerCapture: () => {
        if (dragStartedRef.current) {
          finishDrag(false);
        }
      },
    }),
    [beginDrag, clearLongPress, finishDrag, scheduleFrame, scrollRef],
  );

  const shouldIgnoreClick = useCallback(() => suppressClickRef.current, []);

  useEffect(
    () => () => {
      clearLongPress();

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    },
    [clearLongPress],
  );

  return {
    session,
    previewLayout: session?.previewLayout ?? null,
    previewRect: session?.previewRect ?? null,
    isDragging: session !== null,
    overlay,
    pointerRef,
    getPointerHandlers,
    refreshTarget,
    cancelDrag,
    shouldIgnoreClick,
  };
}
