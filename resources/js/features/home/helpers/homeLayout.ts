import { MaxContentWidth } from "@/constants/theme";
import {
  getVisualCellSize,
  getVisualSpanSize,
  GRID_BREAKPOINT,
  GRID_GAP,
  GRID_PADDING,
} from "@/features/home/helpers/gridLayout";

export const PAGE_MAX_WIDTH = 1200;

const PROFILE_VISUAL_SPAN = 2;
const GRID_VISUAL_SPAN = 4;
const WIDE_VISUAL_SPAN = PROFILE_VISUAL_SPAN + GRID_VISUAL_SPAN;
const WIDE_VISUAL_GAPS =
  Math.max(0, PROFILE_VISUAL_SPAN - 1) + Math.max(0, GRID_VISUAL_SPAN - 1);

export type HomeLayout = {
  compact: boolean;
  pageWidth: number;
  gridWidth: number;
  profileWidth: number;
};

export function getHomeLayout(
  windowWidth: number,
  reservedWidth: number = 0,
): HomeLayout {
  const safeWidth = Math.max(0, windowWidth);

  if (safeWidth < GRID_BREAKPOINT) {
    const contentWidth = Math.min(safeWidth, MaxContentWidth);
    const visualCellSize = getVisualCellSize(contentWidth, PROFILE_VISUAL_SPAN);

    return {
      compact: true,
      pageWidth: contentWidth,
      gridWidth: contentWidth,
      profileWidth: getVisualSpanSize(visualCellSize, PROFILE_VISUAL_SPAN),
    };
  }

  const availableWidth = Math.max(0, safeWidth - Math.max(0, reservedWidth));
  const pageWidthBudget = Math.min(
    Math.max(0, availableWidth - GRID_PADDING * 2),
    PAGE_MAX_WIDTH,
  );
  const visualCellSize = Math.max(
    0,
    Math.floor(
      (pageWidthBudget - GRID_PADDING * 2 - GRID_GAP * WIDE_VISUAL_GAPS) /
        WIDE_VISUAL_SPAN,
    ),
  );
  const profileWidth = getVisualSpanSize(visualCellSize, PROFILE_VISUAL_SPAN);
  const gridWidth =
    GRID_PADDING * 2 + getVisualSpanSize(visualCellSize, GRID_VISUAL_SPAN);

  return {
    compact: false,
    pageWidth: profileWidth + gridWidth,
    gridWidth,
    profileWidth,
  };
}
