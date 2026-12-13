import type { Rect } from "@/features/home/helpers/gridLayout";

export const REVEAL_MARGIN = 16;

export function getScrollOffsetToReveal(
  rect: Rect,
  viewportHeight: number,
  scrollOffset: number,
  margin: number = REVEAL_MARGIN,
): number {
  if (viewportHeight <= 0) {
    return Math.max(0, scrollOffset);
  }

  const top = rect.y - margin;
  const bottom = rect.y + rect.height + margin;

  if (top < scrollOffset) {
    return Math.max(0, top);
  }

  if (bottom > scrollOffset + viewportHeight) {
    return Math.max(0, bottom - viewportHeight);
  }

  return Math.max(0, scrollOffset);
}
