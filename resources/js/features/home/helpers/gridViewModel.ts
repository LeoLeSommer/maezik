import {
  findFirstFreeCell,
  getCardRect,
  type GridLayout,
  type GridMetrics,
  type Rect,
} from "@/features/home/helpers/gridLayout";

export const ADD_SLOT_WIDTH = 2;
export const ADD_SLOT_HEIGHT = 2;
export const TOOLBAR_GAP = 8;
export const TOOLBAR_SPACE_GAP = 24;

export type ToolbarPlacement = {
  x: number;
  y: number;
};

export function getAddSlotRect(layout: GridLayout, metrics: GridMetrics): Rect {
  const cell = findFirstFreeCell(layout, ADD_SLOT_WIDTH, ADD_SLOT_HEIGHT);

  return getCardRect(
    {
      id: "add-widget",
      ...cell,
      width: ADD_SLOT_WIDTH,
      height: ADD_SLOT_HEIGHT,
    },
    metrics,
  );
}

export function getToolbarPlacement(
  rect: Rect,
  toolbarWidth: number,
  metrics: GridMetrics,
  gap: number = TOOLBAR_GAP,
): ToolbarPlacement {
  const centeredX = rect.x + rect.width / 2 - toolbarWidth / 2;
  const maxX = Math.max(
    metrics.padding,
    metrics.contentWidth - metrics.padding - toolbarWidth,
  );

  return {
    x: Math.min(maxX, Math.max(metrics.padding, centeredX)),
    y: rect.y + rect.height + gap,
  };
}

export type CanvasHeightArgs = {
  gridHeight: number;
  showAddSlot: boolean;
  addSlotRect: Rect;
  showToolbar: boolean;
  metrics: GridMetrics;
  toolbarHeight: number;
  toolbarSpaceGap?: number;
};

export function getCanvasHeight({
  gridHeight,
  showAddSlot,
  addSlotRect,
  showToolbar,
  metrics,
  toolbarHeight,
  toolbarSpaceGap = TOOLBAR_SPACE_GAP,
}: CanvasHeightArgs): number {
  const addSlotBottom = showAddSlot
    ? addSlotRect.y + addSlotRect.height + metrics.padding
    : 0;
  const toolbarSpace = showToolbar ? toolbarHeight + toolbarSpaceGap : 0;

  return Math.max(gridHeight, addSlotBottom) + toolbarSpace;
}
