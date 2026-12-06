"use client";

import { useEffect, type RefObject } from "react";

const EDGE_SIZE = 72;
const MAX_SPEED = 900;

type Point = {
  x: number;
  y: number;
};

type UseGridAutoScrollArgs = {
  scrollRef: RefObject<HTMLDivElement | null>;
  pointerRef: RefObject<Point>;
  enabled: boolean;
  onTick: () => void;
};

export default function useGridAutoScroll({
  scrollRef,
  pointerRef,
  enabled,
  onTick,
}: UseGridAutoScrollArgs) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const element = scrollRef.current;
      const pointer = pointerRef.current;

      if (element && pointer) {
        const rect = element.getBoundingClientRect();
        const topDistance = pointer.y - rect.top;
        const bottomDistance = rect.bottom - pointer.y;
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

        if (direction !== 0 && intensity > 0) {
          const delta = Math.min(32, now - last);
          const maxOffset = Math.max(
            0,
            element.scrollHeight - element.clientHeight,
          );
          const distance = direction * MAX_SPEED * intensity * (delta / 1000);
          const nextOffset = Math.min(
            maxOffset,
            Math.max(0, element.scrollTop + distance),
          );

          if (nextOffset !== element.scrollTop) {
            element.scrollTop = nextOffset;
            onTick();
          }
        }
      }

      last = now;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [enabled, onTick, pointerRef, scrollRef]);
}
