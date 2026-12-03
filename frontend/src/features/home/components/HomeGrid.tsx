import { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ScrollView,
} from "react-native";
import Animated, {
  useAnimatedRef,
  useSharedValue,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Palette } from "@/constants/theme";
import {
  getCardRect,
  getGridHeight,
  type GridLayout,
} from "@/features/home/helpers/gridLayout";
import useCardGrid from "@/features/home/hooks/useCardGrid";
import useGridAutoScroll from "@/features/home/hooks/useGridAutoScroll";
import useGridDrag from "@/features/home/hooks/useGridDrag";
import PastelBackdrop from "@/shared/components/PastelBackdrop";

import GridCard from "./GridCard";
import GridPlaceholder from "./GridPlaceholder";

const FAB_CLEARANCE = 120;

export default function HomeGrid() {
  const { t } = useTranslation();
  const { cards, metrics, layout, addCard, resizeCard, commitCards } =
    useCardGrid();
  const scrollRef = useAnimatedRef<ScrollView>();
  const rootRef = useAnimatedRef<View>();
  const scrollY = useSharedValue(0);

  const contentWidth = metrics.contentWidth;
  const gridHeight = getGridHeight(layout, metrics);
  const viewportHeight = useSharedValue(0);
  const contentHeightForScroll = useSharedValue(0);

  const drag = useGridDrag({
    cards,
    metrics,
    layout,
    scrollRef,
    rootRef,
    scrollY,
    onCommitCards: commitCards,
  });
  const { updateTarget, cancelDrag } = drag;
  const isDragging = drag.session !== null;
  const visibleGridHeight = Math.max(
    gridHeight,
    getGridHeight(drag.previewLayout ?? layout, metrics),
  );

  const handleTargetChange = useCallback(
    (x: number, y: number) => {
      updateTarget(x, y);
    },
    [updateTarget],
  );

  const autoScroll = useGridAutoScroll({
    scrollRef,
    scrollY,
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
    contentHeightForScroll.value = visibleGridHeight + FAB_CLEARANCE;
  }, [contentHeightForScroll, visibleGridHeight]);

  useEffect(() => {
    cancelDrag();
  }, [metrics.columns, cancelDrag]);

  const visibleLayout: GridLayout = drag.previewLayout ?? layout;
  const placements = useMemo(
    () =>
      new Map(
        visibleLayout.placements.map((placement) => [placement.id, placement]),
      ),
    [visibleLayout],
  );
  const activeId = drag.session?.activeId ?? null;
  const activeCard = activeId
    ? (cards.find((card) => card.id === activeId) ?? null)
    : null;

  return (
    <SafeAreaView style={styles.safeArea}>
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
          onScroll={autoScroll}
          scrollEventThrottle={16}
          scrollEnabled={!isDragging}
          showsVerticalScrollIndicator={false}
          style={[styles.scrollView, { width: contentWidth }]}
          contentContainerStyle={{
            minHeight: visibleGridHeight + FAB_CLEARANCE,
          }}
        >
          <View style={[styles.grid, { height: visibleGridHeight }]}>
            {drag.previewRect ? (
              <GridPlaceholder rect={drag.previewRect} />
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
                  x={rect.x}
                  y={rect.y}
                  width={rect.width}
                  height={rect.height}
                  gesture={drag.getGesture(card.id, card.size)}
                  onPressSize={resizeCard}
                  disabled={isDragging}
                  hidden={card.id === activeId}
                />
              );
            })}
          </View>
        </Animated.ScrollView>

        {activeCard ? (
          <GridCard
            card={activeCard}
            x={0}
            y={0}
            width={0}
            height={0}
            overlay
            overlayX={drag.dragX}
            overlayY={drag.dragY}
            overlayWidth={drag.overlayWidth}
            overlayHeight={drag.overlayHeight}
            overlayScale={drag.overlayScale}
          />
        ) : null}

        <View pointerEvents="box-none" style={styles.fabContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("home.addCard")}
            disabled={isDragging}
            onPress={addCard}
            className="h-16 w-16 items-center justify-center rounded-full bg-primary shadow-lg active:scale-95"
          >
            <Text className="text-3xl font-light text-primary-foreground">
              +
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.background,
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
  fabContainer: {
    position: "absolute",
    right: 24,
    bottom: 24,
  },
});
