"use client";

import {
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DraggableSyntheticListeners,
  type DragMoveEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import {
  getCardRect,
  moveCards,
  resolveLayout,
  resolveTargetCell,
  type GridCard,
  type GridLayout,
  type GridMetrics,
  type Rect,
} from "@/features/home/helpers/gridLayout";

const LONG_PRESS_MS = 220;
const LIFT_SCALE = 1.04;
const MOUSE_ACTIVATION_DISTANCE = 6;
const TOUCH_ACTIVATION_TOLERANCE = 6;
const DROP_SETTLE_MS = 220;

const INTERACTIVE_SELECTOR =
  "input, textarea, button, a, [contenteditable='true']";

type DragSession = {
  activeId: string;
  targetX: number;
  targetY: number;
  card: GridCard;
  previewLayout: GridLayout;
  previewRect: Rect;
};

export type GridDragOverlay = {
  card: GridCard;
  width: number;
  height: number;
};

type Point = {
  x: number;
  y: number;
};

type DragListenerEvent = {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
  button?: number;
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

export function guardDragListeners(
  listeners: DraggableSyntheticListeners,
): DraggableSyntheticListeners {
  if (!listeners) {
    return undefined;
  }

  const guarded: Record<string, (event: DragListenerEvent) => void> = {};

  for (const [name, handler] of Object.entries(listeners)) {
    guarded[name] = (event) => {
      if (canStartDrag(event)) {
        handler(event);
      }
    };
  }

  return guarded;
}

function canStartDrag(event: DragListenerEvent): boolean {
  const target = event.target;
  const currentTarget = event.currentTarget;

  if (!(target instanceof Element) || !(currentTarget instanceof Node)) {
    return false;
  }

  // Portaled dialogs bubble through React but live outside this card.
  if (!currentTarget.contains(target)) {
    return false;
  }

  if (typeof event.button === "number" && event.button !== 0) {
    return false;
  }

  const interactive = target.closest(INTERACTIVE_SELECTOR);

  return !interactive || interactive.hasAttribute("data-grid-drag");
}

function getActivatorPoint(event: Event | null): Point | null {
  if (!event) {
    return null;
  }

  const touch = (event as TouchEvent).touches?.[0];

  if (touch) {
    return { x: touch.clientX, y: touch.clientY };
  }

  const mouse = event as MouseEvent;

  return typeof mouse.clientX === "number"
    ? { x: mouse.clientX, y: mouse.clientY }
    : null;
}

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
  const [overlay, setOverlay] = useState<GridDragOverlay | null>(null);
  const [isSettling, setIsSettling] = useState(false);
  const sessionRef = useRef<DragSession | null>(null);
  const cardsRef = useRef(cards);
  const metricsRef = useRef(metrics);
  const layoutRef = useRef(layout);
  const commitRef = useRef(onCommitCards);
  const offsetsRef = useRef({ x: gridOffsetX, y: gridOffsetY });
  const previewCardsRef = useRef<GridCard[] | null>(null);
  const pointerRef = useRef<Point>({ x: 0, y: 0 });
  const grabOffsetRef = useRef<Point>({ x: 0, y: 0 });
  const contentStartRef = useRef<Point>({ x: 0, y: 0 });
  const activeSpanRef = useRef(1);
  const cancelledRef = useRef(false);
  const suppressClickRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: MOUSE_ACTIVATION_DISTANCE },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: LONG_PRESS_MS,
        tolerance: TOUCH_ACTIVATION_TOLERANCE,
      },
    }),
  );

  useEffect(() => {
    cardsRef.current = cards;
    metricsRef.current = metrics;
    layoutRef.current = layout;
    commitRef.current = onCommitCards;
    offsetsRef.current = { x: gridOffsetX, y: gridOffsetY };
  }, [cards, gridOffsetX, gridOffsetY, layout, metrics, onCommitCards]);

  const clearSettle = useCallback(() => {
    if (settleTimerRef.current !== null) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    setIsSettling(false);
  }, []);

  const syncPointer = useCallback(
    (delta: Point) => {
      const element = scrollRef.current;

      if (!element) {
        return;
      }

      const scrollRect = element.getBoundingClientRect();
      const offsets = offsetsRef.current;
      const contentX = contentStartRef.current.x + delta.x;
      const contentY = contentStartRef.current.y + delta.y;

      pointerRef.current = {
        x: contentX + scrollRect.left + offsets.x,
        y: contentY + scrollRect.top - element.scrollTop + offsets.y,
      };
    },
    [scrollRef],
  );

  const refreshTarget = useCallback(() => {
    const current = sessionRef.current;
    const element = scrollRef.current;

    if (!current || !element) {
      return;
    }

    const scrollRect = element.getBoundingClientRect();
    const offsets = offsetsRef.current;
    const metrics = metricsRef.current;
    const cell = resolveTargetCell(
      pointerRef.current.x - scrollRect.left - offsets.x,
      pointerRef.current.y - scrollRect.top + element.scrollTop - offsets.y,
      grabOffsetRef.current.x,
      grabOffsetRef.current.y,
      metrics.cellSize,
      metrics.gap,
      metrics.padding,
      metrics.columns,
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
      metrics.columns,
    );
    const previewLayout = resolveLayout(
      nextCards,
      metrics.columns,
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
      previewRect: getCardRect(previewPlacement, metrics),
    };

    sessionRef.current = nextSession;
    setSession(nextSession);
  }, [scrollRef]);

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      if (sessionRef.current) {
        return;
      }

      clearSettle();

      const cardId = String(event.active.id);
      const currentCards = cardsRef.current;
      const currentMetrics = metricsRef.current;
      const card = currentCards.find((item) => item.id === cardId);
      const placement = layoutRef.current.placements.find(
        (item) => item.id === cardId,
      );
      const element = scrollRef.current;

      if (!card || !placement || !element) {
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

      const scrollRect = element.getBoundingClientRect();
      const offsets = offsetsRef.current;
      const cardLeft =
        scrollRect.left - element.scrollLeft + offsets.x + originRect.x;
      const cardTop =
        scrollRect.top - element.scrollTop + offsets.y + originRect.y;
      const press = getActivatorPoint(event.activatorEvent) ?? {
        x: cardLeft,
        y: cardTop,
      };

      grabOffsetRef.current = { x: press.x - cardLeft, y: press.y - cardTop };
      contentStartRef.current = {
        x: press.x - scrollRect.left - offsets.x,
        y: press.y - scrollRect.top + element.scrollTop - offsets.y,
      };
      pointerRef.current = press;
      activeSpanRef.current = Number.parseInt(card.size, 10);
      cancelledRef.current = false;

      const nextSession: DragSession = {
        activeId: cardId,
        targetX: card.x,
        targetY: card.y,
        card,
        previewLayout,
        previewRect: getCardRect(previewPlacement, currentMetrics),
      };

      sessionRef.current = nextSession;
      setSession(nextSession);
      setOverlay({ card, width: originRect.width, height: originRect.height });
    },
    [clearSettle, scrollRef],
  );

  const handleDragMove = useCallback(
    (event: DragMoveEvent) => {
      if (!sessionRef.current || cancelledRef.current) {
        return;
      }

      syncPointer(event.delta);
      refreshTarget();
    },
    [refreshTarget, syncPointer],
  );

  const finishDrag = useCallback(
    (commit: boolean) => {
      clearSettle();

      const currentSession = sessionRef.current;

      if (commit && currentSession) {
        if (previewCardsRef.current) {
          commitRef.current(previewCardsRef.current);
        }

        setIsSettling(true);
        settleTimerRef.current = setTimeout(() => {
          settleTimerRef.current = null;
          setIsSettling(false);
          setOverlay(null);
        }, DROP_SETTLE_MS);

        suppressClickRef.current = true;
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      } else {
        setOverlay(null);
      }

      previewCardsRef.current = null;
      sessionRef.current = null;
      setSession(null);
    },
    [clearSettle],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      if (cancelledRef.current) {
        cancelledRef.current = false;
        finishDrag(false);
        return;
      }

      syncPointer(event.delta);
      refreshTarget();
      finishDrag(true);
    },
    [finishDrag, refreshTarget, syncPointer],
  );

  const cancelDrag = useCallback(() => {
    cancelledRef.current = false;
    finishDrag(false);
  }, [finishDrag]);

  const shouldIgnoreClick = useCallback(() => suppressClickRef.current, []);

  const dropAnimation = useMemo<DropAnimation>(
    () =>
      ({ active, dragOverlay, transform }) => {
        const child = dragOverlay.node.firstElementChild as HTMLElement | null;

        if (child) {
          child.style.transition = `transform ${DROP_SETTLE_MS}ms ease-out`;
          child.style.transform = "scale(1)";
        }

        const finalTransform = {
          ...transform,
          x: transform.x + active.rect.left - dragOverlay.rect.left,
          y: transform.y + active.rect.top - dragOverlay.rect.top,
          scaleX: 1,
          scaleY: 1,
        };
        const animation = dragOverlay.node.animate(
          [
            { transform: CSS.Transform.toString(transform) },
            { transform: CSS.Transform.toString(finalTransform) },
          ],
          { duration: DROP_SETTLE_MS, easing: "ease-out", fill: "forwards" },
        );

        return new Promise<void>((resolve) => {
          animation.onfinish = () => resolve();
        });
      },
    [],
  );

  useEffect(() => {
    if (!session) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      cancelledRef.current = true;
      previewCardsRef.current = null;
      sessionRef.current = null;
      setSession(null);
      setOverlay(null);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [session]);

  useEffect(
    () => () => {
      if (settleTimerRef.current !== null) {
        clearTimeout(settleTimerRef.current);
      }
    },
    [],
  );

  return {
    sensors,
    overlay,
    previewLayout: session?.previewLayout ?? null,
    previewRect: session?.previewRect ?? null,
    isDragging: session !== null,
    isSettling,
    liftScale: LIFT_SCALE,
    dropAnimation,
    onDragStart: handleDragStart,
    onDragMove: handleDragMove,
    onDragEnd: handleDragEnd,
    onDragCancel: cancelDrag,
    pointerRef,
    refreshTarget,
    cancelDrag,
    shouldIgnoreClick,
  };
}
