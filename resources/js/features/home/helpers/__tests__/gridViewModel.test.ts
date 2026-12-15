import { describe, expect, it } from "vitest";

import {
  getAddSlotRect,
  getCanvasHeight,
  getToolbarPlacement,
  TOOLBAR_GAP,
  TOOLBAR_SPACE_GAP,
} from "@/features/home/helpers/gridViewModel";
import {
  getCardRect,
  type GridLayout,
  type GridMetrics,
} from "@/features/home/helpers/gridLayout";

const metrics: GridMetrics = {
  columns: 8,
  cellSize: 80,
  gap: 12,
  padding: 16,
  contentWidth: 700,
};

const emptyLayout: GridLayout = {
  columns: 8,
  placements: [],
  rowCount: 0,
};

describe("getToolbarPlacement", () => {
  it("centers the toolbar under the card and keeps the default gap", () => {
    const rect = { x: 100, y: 40, width: 200, height: 160 };

    expect(getToolbarPlacement(rect, 100, metrics)).toEqual({
      x: 150,
      y: 40 + 160 + TOOLBAR_GAP,
    });
  });

  it("clamps the toolbar to the left padding near the left edge", () => {
    const rect = { x: 0, y: 40, width: 40, height: 160 };

    expect(getToolbarPlacement(rect, 240, metrics).x).toBe(metrics.padding);
  });

  it("clamps the toolbar to the right padding near the right edge", () => {
    const rect = { x: 600, y: 40, width: 100, height: 160 };

    expect(getToolbarPlacement(rect, 240, metrics).x).toBe(
      metrics.contentWidth - metrics.padding - 240,
    );
  });

  it("keeps a toolbar wider than the content area at the padding", () => {
    const rect = { x: 100, y: 40, width: 200, height: 160 };

    expect(getToolbarPlacement(rect, 900, metrics).x).toBe(metrics.padding);
  });
});

describe("getAddSlotRect", () => {
  it("places the add slot in the first free 2x2 cell", () => {
    const occupiedLayout: GridLayout = {
      columns: 8,
      placements: [
        { id: "card-1", x: 0, y: 0, width: 2, height: 2 },
        { id: "card-2", x: 2, y: 0, width: 2, height: 2 },
      ],
      rowCount: 2,
    };

    expect(getAddSlotRect(occupiedLayout, metrics)).toEqual(
      getCardRect(
        { id: "add-widget", x: 4, y: 0, width: 2, height: 2 },
        metrics,
      ),
    );
  });

  it("places the add slot at the origin on an empty layout", () => {
    expect(getAddSlotRect(emptyLayout, metrics)).toEqual(
      getCardRect(
        { id: "add-widget", x: 0, y: 0, width: 2, height: 2 },
        metrics,
      ),
    );
  });
});

describe("getCanvasHeight", () => {
  const addSlotRect = getCardRect(
    { id: "add-widget", x: 0, y: 0, width: 2, height: 2 },
    metrics,
  );

  it("keeps the grid height without add slot or toolbar", () => {
    expect(
      getCanvasHeight({
        gridHeight: 200,
        showAddSlot: false,
        addSlotRect,
        showToolbar: false,
        metrics,
        toolbarHeight: 48,
      }),
    ).toBe(200);
  });

  it("extends the canvas to cover the add slot bottom plus padding", () => {
    const addSlotBottom = addSlotRect.y + addSlotRect.height + metrics.padding;

    expect(
      getCanvasHeight({
        gridHeight: 200,
        showAddSlot: true,
        addSlotRect,
        showToolbar: false,
        metrics,
        toolbarHeight: 48,
      }),
    ).toBe(Math.max(200, addSlotBottom));
  });

  it("adds the toolbar space below the tallest content", () => {
    const addSlotBottom = addSlotRect.y + addSlotRect.height + metrics.padding;

    expect(
      getCanvasHeight({
        gridHeight: 200,
        showAddSlot: true,
        addSlotRect,
        showToolbar: true,
        metrics,
        toolbarHeight: 48,
      }),
    ).toBe(Math.max(200, addSlotBottom) + 48 + TOOLBAR_SPACE_GAP);
  });

  it("adds the toolbar space on top of the grid height without add slot", () => {
    expect(
      getCanvasHeight({
        gridHeight: 200,
        showAddSlot: false,
        addSlotRect,
        showToolbar: true,
        metrics,
        toolbarHeight: 48,
      }),
    ).toBe(200 + 48 + TOOLBAR_SPACE_GAP);
  });
});
