/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutable. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ScrollView,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedRef,
  useScrollViewOffset,
  useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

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
import PastelBackdrop from "@/shared/components/PastelBackdrop";
import ThemeButton from "@/shared/components/ThemeButton";
import ThemeSheet from "@/shared/components/ThemeSheet";
import useTheme from "@/shared/hooks/useTheme";

import AddWidgetMenu from "./AddWidgetMenu";
import AddWidgetSlot from "./AddWidgetSlot";
import DeleteWidgetDialog from "./DeleteWidgetDialog";
import GridCard from "./GridCard";
import GridPlaceholder from "./GridPlaceholder";
import ProfileCard from "./ProfileCard";
import LinkImageEditor from "./widgets/LinkImageEditor";
import ProfileAvatarEditor from "./widgets/ProfileAvatarEditor";
import WidgetToolbar, {
  LINK_TOOLBAR_WIDTH,
  TEXT_TOOLBAR_WIDTH,
  TOOLBAR_HEIGHT,
  VIDEO_TOOLBAR_WIDTH,
} from "./WidgetToolbar";

const BOTTOM_CONTROLS_CLEARANCE = 120;
const TOOLBAR_GAP = 8;
/* react-native-web supports sticky positioning, but React Native types do not. */
const stickyProfileStyle =
  Platform.OS === "web"
    ? ({ position: "sticky", top: 0 } as unknown as ViewStyle)
    : undefined;

export default function HomeGrid() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const homeLayout = useMemo(() => getHomeLayout(windowWidth), [windowWidth]);
  const isCompact = homeLayout.compact;
  const {
    cards,
    metrics,
    layout,
    addCard,
    setCardSize,
    commitCards,
    removeCard,
  } = useCardGrid(homeLayout.gridWidth);
  const {
    widgets,
    updateWidgetText,
    updateWidgetLink,
    updateWidgetVideo,
    updateWidgetYoutube,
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
  const scrollRef = useAnimatedRef<ScrollView>();
  const rootRef = useAnimatedRef<View>();
  const scrollY = useSharedValue(0);
  const gridOffsetX = useSharedValue(0);
  const gridOffsetY = useSharedValue(0);
  // The drag scroll value can lag behind, so reveal from the real offset.
  const revealScrollY = useScrollViewOffset(scrollRef);

  const contentWidth = metrics.contentWidth;
  const gridHeight = getGridHeight(layout, metrics);
  const gridOffsetXPixels = isCompact ? 0 : homeLayout.profileWidth;
  const gridOffsetYPixels = isCompact
    ? metrics.padding + homeLayout.profileWidth
    : 0;
  const scrollWidth = isCompact ? contentWidth : homeLayout.pageWidth;
  const pageContentHeight = isCompact
    ? gridOffsetYPixels + gridHeight
    : Math.max(gridHeight, metrics.padding + homeLayout.profileWidth);
  const viewportHeight = useSharedValue(0);
  const contentHeightForScroll = useSharedValue(0);

  const drag = useGridDrag({
    cards,
    metrics,
    layout,
    scrollRef,
    rootRef,
    scrollY,
    gridOffsetX,
    gridOffsetY,
    onCommitCards: commitCards,
  });
  const { updateTarget, cancelDrag } = drag;
  const isDragging = drag.session !== null;
  const visibleGridHeight = Math.max(
    gridHeight,
    getGridHeight(drag.previewLayout ?? layout, metrics),
  );

  const visibleLayout: GridLayout = drag.previewLayout ?? layout;
  const showAddSlot = !isDragging;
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
  const draggedId = drag.session?.activeId ?? null;
  const draggedCard = draggedId
    ? (cards.find((card) => card.id === draggedId) ?? null)
    : null;
  const draggedPlacement = draggedCard
    ? (placements.get(draggedCard.id) ?? null)
    : null;
  const draggedRect = draggedPlacement
    ? getCardRect(draggedPlacement, metrics)
    : null;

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
    !isDragging &&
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

  useEffect(() => {
    gridOffsetX.value = gridOffsetXPixels;
    gridOffsetY.value = gridOffsetYPixels;
  }, [gridOffsetX, gridOffsetXPixels, gridOffsetY, gridOffsetYPixels]);

  const handleTargetChange = useCallback(
    (x: number, y: number) => {
      updateTarget(x, y);
    },
    [updateTarget],
  );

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
      } else {
        updateWidgetText(cardId, "");
      }

      setIsAddMenuOpen(false);
      setIsEditing(true);
      setActiveCardId(cardId);
    },
    [
      addCard,
      updateWidgetLink,
      updateWidgetText,
      updateWidgetVideo,
      updateWidgetYoutube,
    ],
  );

  // Wait for the layout update before measuring the new card.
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

    const currentOffset = revealScrollY.value;
    const rect = getCardRect(placement, metrics);
    const targetOffset = getScrollOffsetToReveal(
      { ...rect, y: rect.y + gridOffsetYPixels },
      viewportHeight.value,
      currentOffset,
    );

    if (targetOffset === currentOffset) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: targetOffset, animated: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [
    gridOffsetYPixels,
    layout,
    metrics,
    revealScrollY,
    scrollRef,
    viewportHeight,
  ]);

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

  const autoScroll = useGridAutoScroll({
    scrollRef,
    scrollY,
    gridOffsetX,
    gridOffsetY,
    isDragging: drag.isDragging,
    pointerX: drag.pointerX,
    pointerY: drag.pointerY,
    viewportX: drag.viewportX,
    viewportY: drag.viewportY,
    viewportHeight,
    contentHeight: contentHeightForScroll,
    grabOffsetX: drag.grabOffsetX,
    grabOffsetY: drag.grabOffsetY,
    cellSize: drag.cellSize,
    gap: drag.gap,
    padding: drag.padding,
    columns: drag.columns,
    activeSpanWidth: drag.activeSpanWidth,
    targetX: drag.targetX,
    targetY: drag.targetY,
    autoScrollActive: isDragging,
    onTargetChange: handleTargetChange,
  });

  useEffect(() => {
    contentHeightForScroll.value =
      pageContentHeight + BOTTOM_CONTROLS_CLEARANCE;
  }, [contentHeightForScroll, pageContentHeight]);

  useEffect(() => {
    cancelDrag();
  }, [metrics.columns, cancelDrag]);

  const profileCard = (
    <ProfileCard
      editing={isEditing}
      onChange={updateProfile}
      onPickAvatar={handlePickAvatar}
      profile={profile}
    />
  );

  const gridContent = (
    <View style={[styles.grid, { width: contentWidth, height: canvasHeight }]}>
      {drag.previewRect ? <GridPlaceholder rect={drag.previewRect} /> : null}

      {showAddSlot ? (
        <AddWidgetSlot
          compact={isCompact}
          rect={addSlotRect}
          onPressAdd={handleOpenAddMenu}
          onSelect={handleSelectWidget}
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
            card={card}
            widget={getWidget(widgets, card.id)}
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            gesture={
              isEditing ? drag.getGesture(card.id, card.size) : undefined
            }
            onActivate={handleActivateCard}
            onPressImage={handlePressImage}
            onChangeWidgetText={(text) => updateWidgetText(card.id, text)}
            onChangeWidgetLink={(link) => updateWidgetLink(card.id, link)}
            onChangeWidgetVideo={(video) => updateWidgetVideo(card.id, video)}
            onWidgetFitted={(fontSize) => handleWidgetFitted(card.id, fontSize)}
            editing={isEditing}
            active={isEditing && card.id === activeCardId}
            disabled={isDragging}
            hidden={card.id === draggedId}
            focusUrlRequest={
              focusUrlRequest?.cardId === card.id
                ? focusUrlRequest.token
                : undefined
            }
            initialWidgetFontSize={fittedFontSizes[card.id]}
          />
        );
      })}

      {showToolbar && activeCard && activeWidget ? (
        <WidgetToolbar
          key={activeCard.id}
          card={activeCard}
          widget={activeWidget}
          width={toolbarWidth}
          x={toolbarX}
          y={toolbarY}
          onChangeLink={(link) => updateWidgetLink(activeCard.id, link)}
          onChangeYoutube={(youtube) =>
            updateWidgetYoutube(activeCard.id, youtube)
          }
          onPressImage={() => handlePressImage(activeCard.id)}
          onPressLink={handlePressLink}
          onPickVideo={() => handlePickVideo(activeCard.id)}
          onPressDelete={() => setDeleteCardId(activeCard.id)}
          onResize={(size) => setCardSize(activeCard.id, size)}
        />
      ) : null}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <PastelBackdrop />
      <Animated.View
        ref={rootRef}
        collapsable={false}
        style={styles.root}
        onLayout={(event) => {
          viewportHeight.value = event.nativeEvent.layout.height;
        }}
      >
        <Animated.ScrollView
          ref={scrollRef}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onScroll={autoScroll}
          scrollEventThrottle={16}
          scrollEnabled={!isDragging}
          showsVerticalScrollIndicator={false}
          style={[styles.scrollView, { width: scrollWidth }]}
          contentContainerStyle={{
            minHeight: pageContentHeight + BOTTOM_CONTROLS_CLEARANCE,
          }}
        >
          {isCompact ? (
            <>
              <View
                style={{
                  width: homeLayout.profileWidth + metrics.padding * 2,
                  alignSelf: "center",
                  paddingHorizontal: metrics.padding,
                  paddingTop: metrics.padding,
                  zIndex: 10,
                }}
              >
                {profileCard}
              </View>
              {gridContent}
            </>
          ) : (
            <View
              style={{
                width: homeLayout.pageWidth,
                flexDirection: "row",
                alignItems: "flex-start",
              }}
            >
              <View
                style={[
                  {
                    width: homeLayout.profileWidth,
                    paddingTop: metrics.padding,
                    zIndex: 10,
                  },
                  stickyProfileStyle,
                ]}
              >
                {profileCard}
              </View>
              {gridContent}
            </View>
          )}
        </Animated.ScrollView>

        {draggedCard ? (
          <GridCard
            card={draggedCard}
            widget={getWidget(widgets, draggedCard.id)}
            x={0}
            y={0}
            width={draggedRect?.width ?? 0}
            height={draggedRect?.height ?? 0}
            overlay
            initialWidgetFontSize={fittedFontSizes[draggedCard.id]}
            overlayX={drag.dragX}
            overlayY={drag.dragY}
            overlayWidth={drag.overlayWidth}
            overlayHeight={drag.overlayHeight}
            overlayScale={drag.overlayScale}
          />
        ) : null}

        <View pointerEvents="box-none" style={styles.editContainer}>
          <Pressable
            accessibilityLabel={editLabel}
            accessibilityRole="button"
            accessibilityState={{ selected: isEditing }}
            disabled={isDragging}
            onPress={toggleEditing}
            className={`h-12 min-w-32 flex-row items-center justify-center gap-2 rounded-full border px-4 shadow-lg active:scale-95 ${
              isEditing ? "border-primary bg-primary" : "border-border bg-card"
            }`}
          >
            <Text
              aria-hidden
              className={`text-base font-semibold ${
                isEditing ? "text-primary-foreground" : "text-foreground"
              }`}
            >
              {isEditing ? "✓" : "✎"}
            </Text>
            <Text
              className={`text-sm font-semibold ${
                isEditing ? "text-primary-foreground" : "text-foreground"
              }`}
            >
              {editLabel}
            </Text>
          </Pressable>

          <ThemeButton onPress={() => setIsThemeSheetOpen(true)} />
        </View>
      </Animated.View>

      <AddWidgetMenu
        visible={isCompact && isAddMenuOpen}
        onClose={() => setIsAddMenuOpen(false)}
        onSelect={handleSelectWidget}
      />

      <ThemeSheet
        visible={isThemeSheetOpen}
        onClose={() => setIsThemeSheetOpen(false)}
      />

      <DeleteWidgetDialog
        visible={deleteCardId !== null}
        onCancel={() => setDeleteCardId(null)}
        onConfirm={handleConfirmDelete}
      />

      {imageEditorCard && imageEditorWidget?.type === "link" ? (
        <LinkImageEditor
          key={imageEditorCard.id}
          image={imageEditorWidget.image}
          label={getLinkLabel(imageEditorWidget)}
          onApply={handleApplyImage}
          onCancel={() => setImageEditorCardId(null)}
          url={imageEditorWidget.url}
        />
      ) : null}

      {avatarEditor ? (
        <ProfileAvatarEditor
          key="profile-avatar"
          uri={avatarEditor.uri}
          onApply={handleApplyAvatar}
          onCancel={() => setAvatarEditor(null)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  root: {
    flex: 1,
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    position: "relative",
    width: "100%",
  },
  editContainer: {
    position: "absolute",
    left: 24,
    bottom: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
