"use client";

import { Check, Loader2, Pencil } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { pickAvatarAsync } from "@/features/home/helpers/avatarPicker";
import {
  findFirstFreeCell,
  getCardRect,
  getGridHeight,
  type GridLayout,
} from "@/features/home/helpers/gridLayout";
import { getHomeLayout } from "@/features/home/helpers/homeLayout";
import type { ProfileAvatar } from "@/features/home/helpers/profile";
import { getScrollOffsetToReveal } from "@/features/home/helpers/scrollIntoView";
import useCardGrid from "@/features/home/hooks/useCardGrid";
import useGridAutoScroll from "@/features/home/hooks/useGridAutoScroll";
import useGridDrag from "@/features/home/hooks/useGridDrag";
import useHomeWidgets from "@/features/home/hooks/useHomeWidgets";
import useProfile from "@/features/home/hooks/useProfile";
import { getWidgetDefinition } from "@/features/home/widgets/definitions";
import DeleteWidgetDialog from "@/features/home/widgets/DeleteWidgetDialog";
import { getWidget } from "@/features/home/widgets/homeWidget";
import { WIDGET_MODELS } from "@/features/home/widgets/models";
import type { WidgetType } from "@/features/home/widgets/types";
import WidgetToolbar, {
  TOOLBAR_HEIGHT,
} from "@/features/home/widgets/WidgetToolbar";
import ThemeButton from "@/shared/components/ThemeButton";
import ThemeSheet from "@/shared/components/ThemeSheet";
import { Button } from "@/shared/components/ui/button";
import useHydrated from "@/shared/hooks/useHydrated";
import useViewportWidth from "@/shared/hooks/useViewportWidth";

import AddWidgetMenu from "./AddWidgetMenu";
import AddWidgetSlot from "./AddWidgetSlot";
import GridCard from "./GridCard";
import GridPlaceholder from "./GridPlaceholder";
import ProfileAvatarEditor from "./ProfileAvatarEditor";
import ProfileCard from "./ProfileCard";

const TOOLBAR_GAP = 8;

export default function HomeGrid() {
  const { t } = useTranslation();
  const windowWidth = useViewportWidth();
  const hydrated = useHydrated();
  const homeLayout = useMemo(() => getHomeLayout(windowWidth), [windowWidth]);
  const isCompact = homeLayout.compact;
  const {
    cards,
    metrics,
    layout,
    isReady,
    addCard,
    setCardSize,
    commitCards,
    removeCard,
  } = useCardGrid(windowWidth, homeLayout.gridWidth);
  const { widgets, updateWidget, normalizeWidgets, removeWidget } =
    useHomeWidgets();
  const {
    profile,
    updateProfile,
    trimTextEnds: trimProfileTextEnds,
  } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isThemeSheetOpen, setIsThemeSheetOpen] = useState(false);
  const [deleteCardId, setDeleteCardId] = useState<string | null>(null);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [focusUrlRequest, setFocusUrlRequest] = useState<{
    cardId: string;
    token: number;
  } | null>(null);
  const [overlayCardId, setOverlayCardId] = useState<string | null>(null);
  const [avatarEditor, setAvatarEditor] = useState<{ uri: string } | null>(
    null,
  );
  const [fittedFontSizes, setFittedFontSizes] = useState<
    Record<string, number>
  >({});
  const pendingRevealCardId = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const contentWidth = metrics.contentWidth;
  const gridHeight = getGridHeight(layout, metrics);
  const gridOffsetXPixels = isCompact ? 0 : homeLayout.profileWidth;
  const gridOffsetYPixels = isCompact
    ? metrics.padding + homeLayout.profileWidth
    : 0;
  const scrollWidth = isCompact ? contentWidth : homeLayout.pageWidth;

  const drag = useGridDrag({
    cards,
    metrics,
    layout,
    scrollRef,
    gridOffsetX: gridOffsetXPixels,
    gridOffsetY: gridOffsetYPixels,
    onCommitCards: commitCards,
  });
  const { cancelDrag } = drag;

  useGridAutoScroll({
    scrollRef,
    pointerRef: drag.pointerRef,
    enabled: drag.isDragging,
    onTick: drag.refreshTarget,
  });

  useEffect(() => {
    cancelDrag();
  }, [cancelDrag, metrics.columns]);

  const visibleLayout: GridLayout = drag.previewLayout ?? layout;
  const visibleGridHeight = Math.max(
    gridHeight,
    getGridHeight(visibleLayout, metrics),
  );
  const showAddSlot = !drag.isDragging && !drag.isSettling;
  const addSlotCell = findFirstFreeCell(visibleLayout, 2, 2);
  const addSlotRect = getCardRect(
    { id: "add-widget", ...addSlotCell, width: 2, height: 2 },
    metrics,
  );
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
  const centeredToolbarX = activeRect
    ? activeRect.x + activeRect.width / 2 - toolbarWidth / 2
    : 0;
  const maxToolbarX = Math.max(
    metrics.padding,
    metrics.contentWidth - metrics.padding - toolbarWidth,
  );
  const toolbarX = Math.min(
    maxToolbarX,
    Math.max(metrics.padding, centeredToolbarX),
  );
  const toolbarY = activeRect
    ? activeRect.y + activeRect.height + TOOLBAR_GAP
    : 0;
  const showToolbar =
    isEditing &&
    !drag.isDragging &&
    !drag.isSettling &&
    activeCard !== null &&
    activeWidget !== null &&
    activeRect !== null;
  const toolbarSpace = showToolbar ? TOOLBAR_HEIGHT + 24 : 0;
  const addSlotBottom = showAddSlot
    ? addSlotRect.y + addSlotRect.height + metrics.padding
    : 0;
  const canvasHeight =
    Math.max(visibleGridHeight, addSlotBottom) + toolbarSpace;

  const overlayCard = overlayCardId
    ? (cards.find((card) => card.id === overlayCardId) ?? null)
    : null;
  const overlayWidget = overlayCard ? getWidget(widgets, overlayCard.id) : null;
  const Overlay = overlayWidget
    ? getWidgetDefinition(overlayWidget).Overlay
    : undefined;

  const handleOpenAddMenu = useCallback(() => {
    if (typeof document !== "undefined") {
      (document.activeElement as HTMLElement | null)?.blur();
    }

    setIsAddMenuOpen(true);
  }, []);

  const handleWidgetFitted = useCallback((cardId: string, fontSize: number) => {
    setFittedFontSizes((current) =>
      current[cardId] === fontSize
        ? current
        : { ...current, [cardId]: fontSize },
    );
  }, []);

  const handleActivateCard = useCallback((cardId: string) => {
    setActiveCardId(cardId);
  }, []);

  const handlePressLink = useCallback(() => {
    if (!activeCardId) {
      return;
    }

    setFocusUrlRequest((current) => ({
      cardId: activeCardId,
      token: (current?.cardId === activeCardId ? current.token : 0) + 1,
    }));
  }, [activeCardId]);

  const handleOpenOverlay = useCallback((cardId: string) => {
    setActiveCardId(cardId);
    setOverlayCardId(cardId);
  }, []);

  const handlePickAvatar = useCallback(async () => {
    try {
      const avatar = await pickAvatarAsync();

      if (avatar) {
        setAvatarEditor({ uri: avatar.uri });
      }
    } catch {
      // Keep the current avatar when the picker cannot open.
    }
  }, []);

  const handleApplyAvatar = useCallback(
    (avatar: ProfileAvatar) => {
      updateProfile({ ...profile, avatar });
      setAvatarEditor(null);
    },
    [profile, updateProfile],
  );

  const toggleEditing = useCallback(() => {
    if (isEditing) {
      normalizeWidgets();
      trimProfileTextEnds();
      setIsEditing(false);
      setActiveCardId(null);
      setFocusUrlRequest(null);
      setOverlayCardId(null);
      setAvatarEditor(null);
      return;
    }

    setIsEditing(true);
    setActiveCardId(cards[0]?.id ?? null);
  }, [cards, isEditing, normalizeWidgets, trimProfileTextEnds]);

  const handleSelectWidget = useCallback(
    (type: WidgetType) => {
      const model = WIDGET_MODELS[type];
      const cardId = addCard();
      pendingRevealCardId.current = cardId;

      if (model.defaultSize) {
        setCardSize(cardId, model.defaultSize);
      }

      updateWidget(cardId, model.createData());

      if (model.focusOnCreate) {
        setFocusUrlRequest({ cardId, token: 1 });
      }

      setIsAddMenuOpen(false);
      setIsEditing(true);
      setActiveCardId(cardId);
    },
    [addCard, setCardSize, updateWidget],
  );

  useEffect(() => {
    const cardId = pendingRevealCardId.current;

    if (!cardId) {
      return;
    }

    const placement = layout.placements.find((item) => item.id === cardId);

    if (!placement) {
      return;
    }

    pendingRevealCardId.current = null;

    const element = scrollRef.current;

    if (!element) {
      return;
    }

    const currentOffset = element.scrollTop;
    const rect = getCardRect(placement, metrics);
    const targetOffset = getScrollOffsetToReveal(
      { ...rect, y: rect.y + gridOffsetYPixels },
      element.clientHeight,
      currentOffset,
    );

    if (targetOffset === currentOffset) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      element.scrollTo({ top: targetOffset, behavior: "smooth" });
    });

    return () => cancelAnimationFrame(frame);
  }, [gridOffsetYPixels, layout, metrics]);

  const handleConfirmDelete = useCallback(() => {
    if (!deleteCardId) {
      return;
    }

    removeCard(deleteCardId);
    removeWidget(deleteCardId);
    setDeleteCardId(null);
    setActiveCardId(null);
    setFocusUrlRequest(null);
    setOverlayCardId(null);
  }, [deleteCardId, removeCard, removeWidget]);

  const editLabel = t(isEditing ? "home.exitEditMode" : "home.enterEditMode");
  const canRender = hydrated && isReady;

  if (!canRender) {
    return (
      <main className="relative h-dvh w-full overflow-hidden bg-background">
        <div className="flex h-full items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </main>
    );
  }

  const profileCard = (
    <ProfileCard
      editing={isEditing}
      onChange={updateProfile}
      onPickAvatar={handlePickAvatar}
      profile={profile}
    />
  );

  const gridContent = (
    <div
      className="relative"
      style={{ width: contentWidth, height: canvasHeight }}
    >
      {drag.previewRect ? <GridPlaceholder rect={drag.previewRect} /> : null}

      {showAddSlot ? (
        <AddWidgetSlot
          compact={isCompact}
          onPressAdd={handleOpenAddMenu}
          onSelect={handleSelectWidget}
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

        return (
          <GridCard
            key={card.id}
            active={isEditing && card.id === activeCardId}
            card={card}
            disabled={drag.isDragging || drag.isSettling}
            editing={isEditing}
            focusUrlRequest={
              focusUrlRequest?.cardId === card.id
                ? focusUrlRequest.token
                : undefined
            }
            height={rect.height}
            initialWidgetFontSize={fittedFontSizes[card.id]}
            onChangeWidget={(next) => updateWidget(card.id, next)}
            onClickShouldIgnore={drag.shouldIgnoreClick}
            onActivate={handleActivateCard}
            onOpenOverlay={handleOpenOverlay}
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
            widget={getWidget(widgets, card.id)}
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
          onOpenOverlay={() => handleOpenOverlay(activeCard.id)}
          onPressDelete={() => setDeleteCardId(activeCard.id)}
          onRequestFocusUrl={handlePressLink}
          onResize={(size) => setCardSize(activeCard.id, size)}
          width={toolbarWidth}
          widget={activeWidget}
          x={toolbarX}
          y={toolbarY}
        />
      ) : null}
    </div>
  );

  return (
    <main className="app-backdrop relative flex h-dvh w-full flex-col overflow-hidden pt-[env(safe-area-inset-top)]">
      <div className="relative z-10 flex min-h-0 flex-1 justify-center">
        <div
          className="h-full overflow-y-auto overflow-x-hidden pb-[calc(env(safe-area-inset-bottom)+7.5rem)]"
          ref={scrollRef}
          style={{ width: scrollWidth }}
        >
          {isCompact ? (
            <>
              <div
                className="relative z-10 mx-auto"
                style={{
                  width: homeLayout.profileWidth + metrics.padding * 2,
                  paddingTop: metrics.padding,
                  paddingLeft: metrics.padding,
                  paddingRight: metrics.padding,
                }}
              >
                {profileCard}
              </div>
              {gridContent}
            </>
          ) : (
            <div
              className="mx-auto flex items-start"
              style={{ width: homeLayout.pageWidth }}
            >
              <div
                className="sticky top-0 z-10 shrink-0 pt-4"
                style={{ width: homeLayout.profileWidth }}
              >
                {profileCard}
              </div>
              {gridContent}
            </div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-6 z-30 flex items-center gap-3">
        <Button
          aria-pressed={isEditing}
          className={`theme-button pointer-events-auto h-12 rounded-full px-4 shadow-lg ${
            isEditing ? "theme-button-solid" : ""
          }`}
          disabled={drag.isDragging || drag.isSettling}
          onClick={toggleEditing}
          type="button"
          variant={isEditing ? "default" : "outline"}
        >
          {isEditing ? <Check /> : <Pencil />}
          <span className="text-sm font-semibold">{editLabel}</span>
        </Button>

        <ThemeButton onPress={() => setIsThemeSheetOpen(true)} />
      </div>

      <AddWidgetMenu
        onClose={() => setIsAddMenuOpen(false)}
        onSelect={handleSelectWidget}
        visible={isCompact && isAddMenuOpen}
      />

      <ThemeSheet
        onClose={() => setIsThemeSheetOpen(false)}
        visible={isThemeSheetOpen}
      />

      <DeleteWidgetDialog
        onCancel={() => setDeleteCardId(null)}
        onConfirm={handleConfirmDelete}
        visible={deleteCardId !== null}
      />

      {Overlay && overlayCard && overlayWidget ? (
        <Overlay
          key={overlayCard.id}
          onChange={(next) => updateWidget(overlayCard.id, next)}
          onClose={() => setOverlayCardId(null)}
          widget={overlayWidget}
        />
      ) : null}

      {avatarEditor ? (
        <ProfileAvatarEditor
          key="profile-avatar"
          onApply={handleApplyAvatar}
          onCancel={() => setAvatarEditor(null)}
          uri={avatarEditor.uri}
        />
      ) : null}
    </main>
  );
}
