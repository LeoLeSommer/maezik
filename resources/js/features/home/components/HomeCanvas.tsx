"use client";

import AddWidgetSlot from "@/features/home/components/AddWidgetSlot";
import GridCard from "@/features/home/components/GridCard";
import GridPlaceholder from "@/features/home/components/GridPlaceholder";
import {
  getCardRect,
  type CardSize,
  type GridCard as GridCardModel,
  type GridMetrics,
  type Rect,
} from "@/features/home/helpers/gridLayout";
import type { HomeEditor } from "@/features/home/hooks/useHomeEditor";
import type {
  DragOverlay,
  GridPointerHandlers,
} from "@/features/home/hooks/useGridDrag";
import type { GridView } from "@/features/home/hooks/useGridView";
import { getWidget } from "@/features/home/widgets/homeWidget";
import WidgetToolbar from "@/features/home/widgets/WidgetToolbar";
import type { HomeWidget, WidgetMap } from "@/features/home/widgets/types";

export type HomeCanvasDrag = {
  previewRect: Rect | null;
  overlay: DragOverlay | null;
  isDragging: boolean;
  isSettling: boolean;
  shouldIgnoreClick: () => boolean;
  getPointerHandlers: (cardId: string, size: CardSize) => GridPointerHandlers;
};

export type HomeCanvasEditor = Pick<
  HomeEditor,
  | "activeCardId"
  | "focusUrlRequest"
  | "handleOpenAddMenu"
  | "handleSelectWidget"
  | "handleActivateCard"
  | "handleOpenOverlay"
  | "handlePressLink"
  | "handleRequestDelete"
>;

export type HomeCanvasProps = {
  accents: number;
  drag: HomeCanvasDrag;
  editor: HomeCanvasEditor;
  fitted: {
    fittedFontSizes: Record<string, number>;
    handleWidgetFitted: (cardId: string, fontSize: number) => void;
  };
  grid: {
    cards: GridCardModel[];
    metrics: GridMetrics;
    setCardSize: (cardId: string, size: CardSize) => void;
  };
  isCompact: boolean;
  isEditing: boolean;
  showOnboarding: boolean;
  view: GridView;
  widgets: {
    widgets: WidgetMap;
    updateWidget: (cardId: string, widget: HomeWidget) => void;
  };
};

export default function HomeCanvas({
  accents,
  drag,
  editor,
  fitted,
  grid,
  isCompact,
  isEditing,
  showOnboarding,
  view,
  widgets,
}: HomeCanvasProps) {
  const { cards, metrics, setCardSize } = grid;
  const { fittedFontSizes, handleWidgetFitted } = fitted;
  const { updateWidget } = widgets;
  const {
    addSlotRect,
    activeCard,
    activeRect,
    activeWidget,
    canvasHeight,
    contentWidth,
    placements,
    showAddSlot,
    showToolbar,
    toolbarWidth,
    toolbarX,
    toolbarY,
  } = view;

  return (
    <div
      className={`relative${showOnboarding ? " pointer-events-none" : ""}`}
      style={{ width: contentWidth, height: canvasHeight }}
    >
      {drag.previewRect ? <GridPlaceholder rect={drag.previewRect} /> : null}

      {showAddSlot ? (
        <AddWidgetSlot
          compact={isCompact}
          onPressAdd={editor.handleOpenAddMenu}
          onSelect={editor.handleSelectWidget}
          rect={addSlotRect}
        />
      ) : null}

      {cards.map((card) => {
        const placement = placements.get(card.id);

        if (!placement) {
          return null;
        }

        const rect = getCardRect(placement, metrics);
        const isDragged = drag.overlay?.card.id === card.id;
        const accentIndex = Number(card.id.replace("card-", "")) % accents;

        return (
          <GridCard
            accentIndex={accentIndex}
            key={card.id}
            active={isEditing && card.id === editor.activeCardId}
            card={card}
            disabled={drag.isDragging || drag.isSettling}
            editing={isEditing}
            focusUrlRequest={
              editor.focusUrlRequest?.cardId === card.id
                ? editor.focusUrlRequest.token
                : undefined
            }
            height={rect.height}
            initialWidgetFontSize={fittedFontSizes[card.id]}
            onChangeWidget={(next) => updateWidget(card.id, next)}
            onClickShouldIgnore={drag.shouldIgnoreClick}
            onActivate={editor.handleActivateCard}
            onOpenOverlay={editor.handleOpenOverlay}
            onWidgetFitted={(fontSize) => handleWidgetFitted(card.id, fontSize)}
            overlay={isDragged}
            overlayScale={drag.overlay?.scale ?? 1}
            overlaySettling={drag.overlay?.settling ?? false}
            overlayX={drag.overlay?.x ?? 0}
            overlayY={drag.overlay?.y ?? 0}
            pointerHandlers={
              isEditing
                ? drag.getPointerHandlers(card.id, card.size)
                : undefined
            }
            widget={getWidget(widgets.widgets, card.id)}
            width={rect.width}
            x={rect.x}
            y={rect.y}
          />
        );
      })}

      {showToolbar && activeCard && activeWidget && activeRect ? (
        <WidgetToolbar
          key={activeCard.id}
          card={activeCard}
          onChange={(next) => updateWidget(activeCard.id, next)}
          onOpenOverlay={() => editor.handleOpenOverlay(activeCard.id)}
          onPressDelete={() => editor.handleRequestDelete(activeCard.id)}
          onRequestFocusUrl={editor.handlePressLink}
          onResize={(size) => setCardSize(activeCard.id, size)}
          width={toolbarWidth}
          widget={activeWidget}
          x={toolbarX}
          y={toolbarY}
        />
      ) : null}
    </div>
  );
}
