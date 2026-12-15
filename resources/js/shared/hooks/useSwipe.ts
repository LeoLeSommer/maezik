"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";

export const DEFAULT_SWIPE_THRESHOLD = 40;

export type SwipeDirection = 1 | -1;

type SwipeStart = {
  pointerId: number;
  x: number;
  y: number;
};

export type SwipeHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
};

export type UseSwipeOptions = {
  enabled?: boolean;
  threshold?: number;
  onSwipe: (direction: SwipeDirection) => void;
};

export type UseSwipeResult = {
  handlers: SwipeHandlers;
  didSwipe: () => boolean;
  consumeSwipe: () => boolean;
};

export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  threshold = DEFAULT_SWIPE_THRESHOLD,
): SwipeDirection | null {
  if (Math.abs(deltaX) < threshold || Math.abs(deltaX) <= Math.abs(deltaY)) {
    return null;
  }

  return deltaX < 0 ? 1 : -1;
}

export default function useSwipe({
  enabled = true,
  threshold = DEFAULT_SWIPE_THRESHOLD,
  onSwipe,
}: UseSwipeOptions): UseSwipeResult {
  const swipeRef = useRef<SwipeStart | null>(null);
  const swipedRef = useRef(false);
  const onSwipeRef = useRef(onSwipe);

  onSwipeRef.current = onSwipe;

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    swipedRef.current = false;

    if (!enabled || event.pointerType === "mouse") {
      return;
    }

    swipeRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = swipeRef.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    swipeRef.current = null;

    const direction = resolveSwipeDirection(
      event.clientX - start.x,
      event.clientY - start.y,
      threshold,
    );

    if (direction === null) {
      return;
    }

    swipedRef.current = true;
    onSwipeRef.current(direction);
  };

  const onPointerCancel = () => {
    swipeRef.current = null;
  };

  return {
    handlers: { onPointerDown, onPointerUp, onPointerCancel },
    didSwipe: () => swipedRef.current,
    consumeSwipe: () => {
      const swiped = swipedRef.current;
      swipedRef.current = false;
      return swiped;
    },
  };
}
