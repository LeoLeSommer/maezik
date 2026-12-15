"use client";

import { useMemo } from "react";

import {
  getAddSlotRect,
  getCanvasHeight,
  getToolbarPlacement,
} from "@/features/home/helpers/gridViewModel";
import {
  getCardRect,
  getGridHeight,
  type GridCard,
  type GridLayout,
  type GridMetrics,
  type Placement,
  type Rect,
} from "@/features/home/helpers/gridLayout";
import { type WidgetDefinition } from "@/features/home/widgets/definition";
import { getWidgetDefinition } from "@/features/home/widgets/definitions";
import { getWidget } from "@/features/home/widgets/homeWidget";
import type { HomeWidget, WidgetMap } from "@/features/home/widgets/types";
import { TOOLBAR_HEIGHT } from "@/features/home/widgets/WidgetToolbar";

export type GridViewDrag = {
  previewLayout: GridLayout | null;
  previewRect: Rect | null;
  isDragging: boolean;
  isSettling: boolean;
};

export type GridViewArgs = {
  grid: {
    cards: GridCard[];
    layout: GridLayout;
    metrics: GridMetrics;
  };
  widgets: {
    widgets: WidgetMap;
  };
  drag: GridViewDrag;
  activeCardId: string | null;
  canEdit: boolean;
  showOnboarding: boolean;
  isEditing: boolean;
};

export type GridView = {
  contentWidth: number;
  visibleLayout: GridLayout;
  visibleGridHeight: number;
  placements: Map<string, Placement>;
  showAddSlot: boolean;
  addSlotRect: Rect;
  activeCard: GridCard | null;
  activeWidget: HomeWidget | null;
  activeDefinition: WidgetDefinition<HomeWidget> | null;
  activeRect: Rect | null;
  toolbarWidth: number;
  toolbarX: number;
  toolbarY: number;
  showToolbar: boolean;
  canvasHeight: number;
};

export default function useGridView({
  grid,
  widgets: widgetStore,
  drag,
  activeCardId,
  canEdit,
  showOnboarding,
  isEditing,
}: GridViewArgs): GridView {
  const { cards, layout, metrics } = grid;
  const { widgets } = widgetStore;
  const contentWidth = metrics.contentWidth;
  const { previewLayout, isDragging, isSettling } = drag;
  const visibleLayout = previewLayout ?? layout;
  const visibleGridHeight = Math.max(
    getGridHeight(layout, metrics),
    getGridHeight(visibleLayout, metrics),
  );
  const showAddSlot = canEdit && !showOnboarding && !isDragging && !isSettling;
  const addSlotRect = getAddSlotRect(visibleLayout, metrics);
  const placements = useMemo(
    () =>
      new Map(
        visibleLayout.placements.map((placement) => [placement.id, placement]),
      ),
    [visibleLayout],
  );

  const activeCard = activeCardId
    ? (cards.find((card) => card.id === activeCardId) ?? null)
    : null;
  const activeWidget = activeCard ? getWidget(widgets, activeCard.id) : null;
  const activeDefinition = activeWidget
    ? getWidgetDefinition(activeWidget)
    : null;
  const activePlacement = activeCardId
    ? (placements.get(activeCardId) ?? null)
    : null;
  const activeRect = activePlacement
    ? getCardRect(activePlacement, metrics)
    : null;
  const toolbarWidth = activeDefinition?.toolbarWidth ?? 0;
  const toolbarPlacement = activeRect
    ? getToolbarPlacement(activeRect, toolbarWidth, metrics)
    : null;
  const showToolbar =
    isEditing &&
    !isDragging &&
    !isSettling &&
    activeCard !== null &&
    activeWidget !== null &&
    activeRect !== null;
  const canvasHeight = getCanvasHeight({
    gridHeight: visibleGridHeight,
    showAddSlot,
    addSlotRect,
    showToolbar,
    metrics,
    toolbarHeight: TOOLBAR_HEIGHT,
  });

  return {
    contentWidth,
    visibleLayout,
    visibleGridHeight,
    placements,
    showAddSlot,
    addSlotRect,
    activeCard,
    activeWidget,
    activeDefinition,
    activeRect,
    toolbarWidth,
    toolbarX: toolbarPlacement?.x ?? 0,
    toolbarY: toolbarPlacement?.y ?? 0,
    showToolbar,
    canvasHeight,
  };
}
