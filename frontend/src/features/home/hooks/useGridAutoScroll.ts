/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutable. */
import { useEffect } from "react";
import type { ScrollView } from "react-native";
import {
  scrollTo,
  useAnimatedScrollHandler,
  useFrameCallback,
  type AnimatedRef,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { resolveTargetCell } from "@/features/home/helpers/gridLayout";

const EDGE_SIZE = 72;
const MAX_SPEED = 900;

type UseGridAutoScrollArgs = {
  scrollRef: AnimatedRef<ScrollView>;
  scrollY: SharedValue<number>;
  gridOffsetX: SharedValue<number>;
  gridOffsetY: SharedValue<number>;
  isDragging: SharedValue<boolean>;
  pointerX: SharedValue<number>;
  pointerY: SharedValue<number>;
  viewportX: SharedValue<number>;
  viewportY: SharedValue<number>;
  viewportHeight: SharedValue<number>;
  contentHeight: SharedValue<number>;
  grabOffsetX: SharedValue<number>;
  grabOffsetY: SharedValue<number>;
  cellSize: SharedValue<number>;
  gap: SharedValue<number>;
  padding: SharedValue<number>;
  columns: SharedValue<number>;
  activeSpanWidth: SharedValue<number>;
  targetX: SharedValue<number>;
  targetY: SharedValue<number>;
  autoScrollActive: boolean;
  onTargetChange: (x: number, y: number) => void;
};

export default function useGridAutoScroll({
  scrollRef,
  scrollY,
  gridOffsetX,
  gridOffsetY,
  isDragging,
  pointerX,
  pointerY,
  viewportX,
  viewportY,
  viewportHeight,
  contentHeight,
  grabOffsetX,
  grabOffsetY,
  cellSize,
  gap,
  padding,
  columns,
  activeSpanWidth,
  targetX,
  targetY,
  autoScrollActive,
  onTargetChange,
}: UseGridAutoScrollArgs) {
  const frameCallback = useFrameCallback((frameInfo) => {
    "worklet";

    if (!isDragging.value) {
      return;
    }

    const topDistance = pointerY.value - viewportY.value;
    const bottomDistance =
      viewportY.value + viewportHeight.value - pointerY.value;
    let direction = 0;
    let intensity = 0;

    if (topDistance < EDGE_SIZE) {
      direction = -1;
      intensity = Math.min(
        1,
        Math.max(0, (EDGE_SIZE - topDistance) / EDGE_SIZE),
      );
    } else if (bottomDistance < EDGE_SIZE) {
      direction = 1;
      intensity = Math.min(
        1,
        Math.max(0, (EDGE_SIZE - bottomDistance) / EDGE_SIZE),
      );
    }

    if (direction === 0 || intensity === 0) {
      return;
    }

    const delta = frameInfo.timeSincePreviousFrame ?? 16;
    const maxOffset = Math.max(0, contentHeight.value - viewportHeight.value);
    const distance = direction * MAX_SPEED * intensity * (delta / 1000);
    const nextOffset = Math.min(
      maxOffset,
      Math.max(0, scrollY.value + distance),
    );

    if (nextOffset === scrollY.value) {
      return;
    }

    scrollTo(scrollRef, 0, nextOffset, false);
    scrollY.value = nextOffset;

    const cell = resolveTargetCell(
      pointerX.value - viewportX.value - gridOffsetX.value,
      pointerY.value - viewportY.value + nextOffset - gridOffsetY.value,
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
      scheduleOnRN(onTargetChange, cell.x, cell.y);
    }
  }, false);

  useEffect(() => {
    frameCallback.setActive(autoScrollActive);
  }, [autoScrollActive, frameCallback]);

  useEffect(() => {
    return () => {
      frameCallback.setActive(false);
    };
  }, [frameCallback]);

  return useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });
}
