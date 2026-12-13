import type { GridCard, GridMode } from "@/features/home/helpers/gridLayout";
import type { ProfileData } from "@/features/home/helpers/profile";
import type { WidgetMap } from "@/features/home/widgets/types";
import type { ThemeId, ThemeMode, TintId } from "@/themes/themeTokens";

export type ThemeSettings = {
  themeId: ThemeId;
  mode: ThemeMode;
  tints: Partial<Record<ThemeId, TintId>>;
  wallpaper?: string;
};

export type PageDocument = {
  profile: ProfileData;
  theme: ThemeSettings;
  layouts: Record<GridMode, GridCard[]>;
  widgets: WidgetMap;
};
