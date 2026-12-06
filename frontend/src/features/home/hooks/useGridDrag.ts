/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutable. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ScrollView, View } from "react-native";
import { Gesture, type PanGesture } from "react-native-gesture-handler";
import {
  measure,
  useSharedValue,
  withSpring,
  type AnimatedRef,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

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

const LIFT_SPRING = { damping: 18, stiffness: 240, mass: 0.7 };
const DROP_SPRING = { damping: 22, stiffness: 220, mass: 0.8 };

export type DragSession = {
  activeId: string;
  targetX: number;
  targetY: number;
  card: GridCard;
  originRect: Rect;
  previewLayout: GridLayout;
  previewRect: Rect;
};

type UseGridDragArgs = {
  cards: GridCard[];
  metrics: GridMetrics;
  layout: GridLayout;
  scrollRef: AnimatedRef<ScrollView>;
  rootRef: AnimatedRef<View>;
  scrollY: SharedValue<number>;
  gridOffsetX: SharedValue<number>;
  gridOffsetY: SharedValue<number>;
  onCommitCards: (cards: GridCard[]) => void;
};

export default function useGridDrag({
  cards,
  metrics,
  layout,
  scrollRef,
  rootRef,
  scrollY,
  gridOffsetX,
  gridOffsetY,
  onCommitCards,
}: UseGridDragArgs) {
  const [session, setSession] = useState<DragSession | null>(null);
  const sessionRef = useRef<DragSession | null>(null);
  const cardsRef = useRef(cards);
  const metricsRef = useRef(metrics);
  const layoutRef = useRef(layout);
  const commitCardsRef = useRef(onCommitCards);
  const previewCardsRef = useRef<GridCard[] | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const gestureCache = useMemo(() => new Map<string, PanGesture>(), []);

  useEffect(() => {
    cardsRef.current = cards;
    metricsRef.current = metrics;
    layoutRef.current = layout;
    commitCardsRef.current = onCommitCards;
  }, [cards, metrics, layout, onCommitCards]);

  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const overlayWidth = useSharedValue(0);
  const overlayHeight = useSharedValue(0);
  const overlayScale = useSharedValue(1);
  const pointerX = useSharedValue(0);
  const pointerY = useSharedValue(0);
  const viewportX = useSharedValue(0);
  const viewportY = useSharedValue(0);
  const overlayOriginX = useSharedValue(0);
  const overlayOriginY = useSharedValue(0);
  const grabOffsetX = useSharedValue(0);
  const grabOffsetY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const targetX = useSharedValue(0);
  const targetY = useSharedValue(0);
  const activeSpanWidth = useSharedValue(1);
  const cellSize = useSharedValue(metrics.cellSize);
  const gap = useSharedValue(metrics.gap);
  const padding = useSharedValue(metrics.padding);
  const columns = useSharedValue(metrics.columns);

  useEffect(() => {
    cellSize.value = metrics.cellSize;
    gap.value = metrics.gap;
    padding.value = metrics.padding;
    columns.value = metrics.columns;
  }, [cellSize, columns, gap, metrics, padding]);

  const clearDrag = useCallback(() => {
    activeIdRef.current = null;
    previewCardsRef.current = null;
    isDragging.value = false;
    sessionRef.current = null;
    setSession(null);
  }, [isDragging]);

  const beginDrag = useCallback(
    (cardId: string) => {
      if (!isDragging.value || sessionRef.current) {
        return;
      }

      const currentCards = cardsRef.current;
      const currentMetrics = metricsRef.current;
      const card = currentCards.find((item) => item.id === cardId);
      const placement = layoutRef.current.placements.find(
        (item) => item.id === cardId,
      );

      if (!card || !placement) {
        clearDrag();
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
        clearDrag();
        return;
      }

      activeIdRef.current = cardId;
      previewCardsRef.current = currentCards;
      overlayWidth.value = originRect.width;
      overlayHeight.value = originRect.height;
      overlayScale.value = withSpring(1.04, LIFT_SPRING);

      const nextSession: DragSession = {
        activeId: cardId,
        targetX: card.x,
        targetY: card.y,
        card,
        originRect,
        previewLayout,
        previewRect: getCardRect(previewPlacement, currentMetrics),
      };

      sessionRef.current = nextSession;
      setSession(nextSession);
    },
    [clearDrag, isDragging, overlayHeight, overlayScale, overlayWidth],
  );

  const updateTarget = useCallback((x: number, y: number) => {
    const current = sessionRef.current;

    if (!current || (current.targetX === x && current.targetY === y)) {
      return;
    }

    const currentCards = cardsRef.current;
    const currentMetrics = metricsRef.current;
    const nextCards = moveCards(
      currentCards,
      current.activeId,
      x,
      y,
      currentMetrics.columns,
    );
    const previewLayout = resolveLayout(
      nextCards,
      currentMetrics.columns,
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
      targetX: x,
      targetY: y,
      previewLayout,
      previewRect: getCardRect(previewPlacement, currentMetrics),
    };

    sessionRef.current = nextSession;
    setSession(nextSession);
  }, []);

  const settleAt = useCallback(
    (rect: Rect) => {
      const finalX =
        viewportX.value - overlayOriginX.value + gridOffsetX.value + rect.x;
      const finalY =
        viewportY.value -
        overlayOriginY.value +
        gridOffsetY.value +
        rect.y -
        scrollY.value;

      dragX.value = withSpring(finalX, DROP_SPRING);
      dragY.value = withSpring(finalY, DROP_SPRING, (finished) => {
        if (finished) {
          scheduleOnRN(clearDrag);
        }
      });
      overlayScale.value = withSpring(1, DROP_SPRING);
    },
    [
      clearDrag,
      dragX,
      dragY,
      gridOffsetX,
      gridOffsetY,
      overlayOriginX,
      overlayOriginY,
      overlayScale,
      scrollY,
      viewportX,
      viewportY,
    ],
  );

  const finishDrag = useCallback(() => {
    const current = sessionRef.current;

    if (!current) {
      clearDrag();
      return;
    }

    const nextCards = previewCardsRef.current;

    if (nextCards) {
      commitCardsRef.current(nextCards);
    }

    settleAt(current.previewRect);
  }, [clearDrag, settleAt]);

  const cancelDrag = useCallback(() => {
    const current = sessionRef.current;

    if (!current) {
      clearDrag();
      return;
    }

    settleAt(current.originRect);
  }, [clearDrag, settleAt]);

  const getGesture = useCallback(
    (cardId: string, size: CardSize): PanGesture => {
      const key = `${cardId}:${size}`;
      const cached = gestureCache.get(key);

      if (cached) {
        return cached;
      }

      const spanWidth = Number.parseInt(size, 10);

      const gesture = Gesture.Pan()
        .activateAfterLongPress(220)
        .minDistance(2)
        .shouldCancelWhenOutside(false)
        .onStart((event) => {
          const measurement = measure(scrollRef);
          const rootMeasurement = measure(rootRef);

          viewportX.value = measurement?.pageX ?? 0;
          viewportY.value = measurement?.pageY ?? 0;
          overlayOriginX.value = rootMeasurement?.pageX ?? 0;
          overlayOriginY.value = rootMeasurement?.pageY ?? 0;
          grabOffsetX.value = event.x;
          grabOffsetY.value = event.y;
          dragX.value = event.absoluteX - event.x - overlayOriginX.value;
          dragY.value = event.absoluteY - event.y - overlayOriginY.value;
          pointerX.value = event.absoluteX;
          pointerY.value = event.absoluteY;
          activeSpanWidth.value = spanWidth;
          targetX.value = -1;
          targetY.value = -1;
          isDragging.value = true;
          scheduleOnRN(beginDrag, cardId);
        })
        .onUpdate((event) => {
          pointerX.value = event.absoluteX;
          pointerY.value = event.absoluteY;
          dragX.value =
            event.absoluteX - grabOffsetX.value - overlayOriginX.value;
          dragY.value =
            event.absoluteY - grabOffsetY.value - overlayOriginY.value;

          const cell = resolveTargetCell(
            event.absoluteX - viewportX.value - gridOffsetX.value,
            event.absoluteY -
              viewportY.value +
              scrollY.value -
              gridOffsetY.value,
            grabOffsetX.value,
            grabOffsetY.value,
            cellSize.value,
            gap.value,
            padding.value,
            columns.value,
            activeSpanWidth.value,
          );

          if (cell.x !== targetX.value || cell.y !== targetY.value) {
            targetX.value = cell.x;
            targetY.value = cell.y;
            scheduleOnRN(updateTarget, cell.x, cell.y);
          }
        })
        .onEnd((_event, success) => {
          if (!success) {
            return;
          }

          isDragging.value = false;
          scheduleOnRN(finishDrag);
        })
        .onFinalize((_event, success) => {
          if (success) {
            return;
          }

          isDragging.value = false;
          scheduleOnRN(cancelDrag);
        });

      gestureCache.set(key, gesture);
      return gesture;
    },
    [
      beginDrag,
      cancelDrag,
      cellSize,
      columns,
      dragX,
      dragY,
      finishDrag,
      gap,
      gestureCache,
      grabOffsetX,
      grabOffsetY,
      gridOffsetX,
      gridOffsetY,
      isDragging,
      overlayOriginX,
      overlayOriginY,
      padding,
      pointerX,
      pointerY,
      rootRef,
      scrollRef,
      scrollY,
      targetX,
      targetY,
      updateTarget,
      viewportX,
      viewportY,
      activeSpanWidth,
    ],
  );

  return {
    session,
    previewLayout: session?.previewLayout ?? null,
    previewRect: session?.previewRect ?? null,
    getGesture,
    updateTarget,
    cancelDrag,
    dragX,
    dragY,
    overlayWidth,
    overlayHeight,
    overlayScale,
    pointerX,
    pointerY,
    viewportX,
    viewportY,
    isDragging,
    targetX,
    targetY,
    activeSpanWidth,
    cellSize,
    gap,
    padding,
    columns,
    grabOffsetX,
    grabOffsetY,
  };
}
