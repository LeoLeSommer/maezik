import { MaxContentWidth } from "@/constants/theme";
import {
  GRID_BREAKPOINT,
  GRID_PADDING,
} from "@/features/home/helpers/gridLayout";

export const PAGE_MAX_WIDTH = 1200;
export const PROFILE_MIN_WIDTH = 260;
export const PROFILE_MAX_WIDTH = 380;

export type HomeLayout = {
  compact: boolean;
  pageWidth: number;
  gridWidth: number;
  profileWidth: number;
};

export function getHomeLayout(windowWidth: number): HomeLayout {
  const safeWidth = Math.max(0, windowWidth);

  if (safeWidth < GRID_BREAKPOINT) {
    const contentWidth = Math.min(safeWidth, MaxContentWidth);

    return {
      compact: true,
      pageWidth: contentWidth,
      gridWidth: contentWidth,
      profileWidth: Math.max(0, contentWidth - GRID_PADDING * 2),
    };
  }

  const pageWidth = Math.min(
    Math.max(0, safeWidth - GRID_PADDING * 2),
    PAGE_MAX_WIDTH,
  );
  const profileWidth = Math.min(
    PROFILE_MAX_WIDTH,
    Math.max(PROFILE_MIN_WIDTH, pageWidth * 0.3),
  );

  return {
    compact: false,
    pageWidth,
    gridWidth: Math.max(0, pageWidth - profileWidth),
    profileWidth,
  };
}
