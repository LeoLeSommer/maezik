"use client";

import { Check, Loader2, Pencil } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import type { AddWidgetType } from "@/features/home/helpers/addWidget";
import { pickAvatarAsync } from "@/features/home/helpers/avatarPicker";
import {
  findFirstFreeCell,
  getCardRect,
  getGridHeight,
  type GridLayout,
} from "@/features/home/helpers/gridLayout";
import { getHomeLayout } from "@/features/home/helpers/homeLayout";
import { getLinkLabel } from "@/features/home/helpers/linkWidget";
import type { ProfileAvatar } from "@/features/home/helpers/profile";
import { getScrollOffsetToReveal } from "@/features/home/helpers/scrollIntoView";
import { pickVideoAsync } from "@/features/home/helpers/videoPicker";
import {
  getWidget,
  type LinkWidgetImage,
} from "@/features/home/helpers/widgets";
import useCardGrid from "@/features/home/hooks/useCardGrid";
import useGridAutoScroll from "@/features/home/hooks/useGridAutoScroll";
import useGridDrag from "@/features/home/hooks/useGridDrag";
import useHomeWidgets from "@/features/home/hooks/useHomeWidgets";
import useProfile from "@/features/home/hooks/useProfile";
import ThemeButton from "@/shared/components/ThemeButton";
import ThemeSheet from "@/shared/components/ThemeSheet";
import { Button } from "@/shared/components/ui/button";
import useHydrated from "@/shared/hooks/useHydrated";
import useViewportWidth from "@/shared/hooks/useViewportWidth";

import AddWidgetMenu from "./AddWidgetMenu";
import AddWidgetSlot from "./AddWidgetSlot";
import DeleteWidgetDialog from "./DeleteWidgetDialog";
import GridCard from "./GridCard";
import GridPlaceholder from "./GridPlaceholder";
import ProfileCard from "./ProfileCard";
import LinkImageEditor from "./widgets/LinkImageEditor";
import ProfileAvatarEditor from "./widgets/ProfileAvatarEditor";
import WidgetToolbar, {
  BANDCAMP_TOOLBAR_WIDTH,
  LINK_TOOLBAR_WIDTH,
  TEXT_TOOLBAR_WIDTH,
  TOOLBAR_HEIGHT,
  VIDEO_TOOLBAR_WIDTH,
} from "./WidgetToolbar";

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
  const {
    widgets,
    updateWidgetText,
    updateWidgetLink,
    updateWidgetVideo,
    updateWidgetYoutube,
    updateWidgetBandcamp,
    trimTextEnds,
    removeWidget,
  } = useHomeWidgets();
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
  const [imageEditorCardId, setImageEditorCardId] = useState<string | null>(
    null,
  );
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
  const showAddSlot = !drag.isDragging;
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
  const activePlacement = activeCardId
    ? (placements.get(activeCardId) ?? null)
    : null;
  const activeRect = activePlacement
    ? getCardRect(activePlacement, metrics)
    : null;
  const toolbarWidth =
    activeWidget?.type === "link"
      ? LINK_TOOLBAR_WIDTH
      : activeWidget?.type === "bandcamp"
        ? BANDCAMP_TOOLBAR_WIDTH
        : activeWidget?.type === "video" || activeWidget?.type === "youtube"
          ? VIDEO_TOOLBAR_WIDTH
          : TEXT_TOOLBAR_WIDTH;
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
    activeCard !== null &&
    activeWidget !== null &&
    activeRect !== null;
  const toolbarSpace = showToolbar ? TOOLBAR_HEIGHT + 24 : 0;
  const addSlotBottom = showAddSlot
    ? addSlotRect.y + addSlotRect.height + metrics.padding
    : 0;
  const canvasHeight =
    Math.max(visibleGridHeight, addSlotBottom) + toolbarSpace;

  const imageEditorCard = imageEditorCardId
    ? (cards.find((card) => card.id === imageEditorCardId) ?? null)
    : null;
  const imageEditorWidget = imageEditorCard
    ? getWidget(widgets, imageEditorCard.id)
    : null;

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

  const handlePressImage = useCallback((cardId: string) => {
    setActiveCardId(cardId);
    setImageEditorCardId(cardId);
  }, []);

  const handlePickVideo = useCallback(
    async (cardId: string) => {
      setActiveCardId(cardId);

      try {
        const video = await pickVideoAsync();

        if (video) {
          updateWidgetVideo(cardId, { type: "video", uri: video.uri });
        }
      } catch {
        // Keep the empty state when the picker cannot open.
      }
    },
    [updateWidgetVideo],
  );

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

  const handleApplyImage = useCallback(
    (image?: LinkWidgetImage) => {
      if (!imageEditorCardId) {
        return;
      }

      const widget = widgets[imageEditorCardId];

      if (widget?.type === "link") {
        updateWidgetLink(imageEditorCardId, { ...widget, image });
      }

      setImageEditorCardId(null);
    },
    [imageEditorCardId, updateWidgetLink, widgets],
  );

  const toggleEditing = useCallback(() => {
    if (isEditing) {
      trimTextEnds();
      trimProfileTextEnds();
      setIsEditing(false);
      setActiveCardId(null);
      setFocusUrlRequest(null);
      setImageEditorCardId(null);
      setAvatarEditor(null);
      return;
    }

    setIsEditing(true);
    setActiveCardId(cards[0]?.id ?? null);
  }, [cards, isEditing, trimProfileTextEnds, trimTextEnds]);

  const handleSelectWidget = useCallback(
    (type: AddWidgetType) => {
      const cardId = addCard();
      pendingRevealCardId.current = cardId;

      if (type === "link") {
        updateWidgetLink(cardId, { type: "link", url: "", label: "" });
        setFocusUrlRequest({ cardId, token: 1 });
      } else if (type === "video") {
        updateWidgetVideo(cardId, { type: "video", uri: "" });
      } else if (type === "youtube") {
        updateWidgetYoutube(cardId, { type: "youtube", url: "" });
      } else if (type === "bandcamp") {
        updateWidgetBandcamp(cardId, {
          type: "bandcamp",
          url: "",
          itemId: "",
          itemType: "album",
        });
      } else {
        updateWidgetText(cardId, "");
      }

      setIsAddMenuOpen(false);
      setIsEditing(true);
      setActiveCardId(cardId);
    },
    [
      addCard,
      updateWidgetBandcamp,
      updateWidgetLink,
      updateWidgetText,
      updateWidgetVideo,
      updateWidgetYoutube,
    ],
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

        return (
          <GridCard
            key={card.id}
            active={isEditing && card.id === activeCardId}
            card={card}
            disabled={drag.isDragging}
            editing={isEditing}
            focusUrlRequest={
              focusUrlRequest?.cardId === card.id
                ? focusUrlRequest.token
                : undefined
            }
            height={rect.height}
            hidden={card.id === drag.session?.activeId}
            initialWidgetFontSize={fittedFontSizes[card.id]}
            onChangeWidgetLink={(link) => updateWidgetLink(card.id, link)}
            onChangeWidgetText={(text) => updateWidgetText(card.id, text)}
            onClickShouldIgnore={drag.shouldIgnoreClick}
            onActivate={handleActivateCard}
            onPressImage={handlePressImage}
            onWidgetFitted={(fontSize) => handleWidgetFitted(card.id, fontSize)}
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
          onChangeLink={(link) => updateWidgetLink(activeCard.id, link)}
          onChangeYoutube={(youtube) =>
            updateWidgetYoutube(activeCard.id, youtube)
          }
          onChangeBandcamp={(bandcamp) =>
            updateWidgetBandcamp(activeCard.id, bandcamp)
          }
          onPickVideo={() => handlePickVideo(activeCard.id)}
          onPressDelete={() => setDeleteCardId(activeCard.id)}
          onPressImage={() => handlePressImage(activeCard.id)}
          onPressLink={handlePressLink}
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

        {drag.overlay ? (
          <GridCard
            card={drag.overlay.card}
            height={drag.overlay.rect.height}
            initialWidgetFontSize={fittedFontSizes[drag.overlay.card.id]}
            overlay
            overlayScale={drag.overlay.scale}
            overlayX={drag.overlay.x}
            overlayY={drag.overlay.y}
            widget={getWidget(widgets, drag.overlay.card.id)}
            width={drag.overlay.rect.width}
            x={0}
            y={0}
          />
        ) : null}
      </div>

      <div className="pointer-events-none absolute bottom-6 left-6 z-30 flex items-center gap-3">
        <Button
          aria-pressed={isEditing}
          className={`theme-button pointer-events-auto h-12 rounded-full px-4 shadow-lg ${
            isEditing ? "theme-button-solid" : ""
          }`}
          disabled={drag.isDragging}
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

      {imageEditorCard && imageEditorWidget?.type === "link" ? (
        <LinkImageEditor
          image={imageEditorWidget.image}
          key={imageEditorCard.id}
          label={getLinkLabel(imageEditorWidget)}
          onApply={handleApplyImage}
          onCancel={() => setImageEditorCardId(null)}
          url={imageEditorWidget.url}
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
