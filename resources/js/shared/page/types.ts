import type { GridCard } from "@/features/home/helpers/gridLayout";
import type { ProfileData } from "@/features/home/helpers/profile";
import type { WidgetMap } from "@/features/home/widgets/types";
import type { ThemeId, ThemeMode, TintId } from "@/themes/themeTokens";

export type ThemeSettings = {
  themeId: ThemeId;
  mode: ThemeMode;
  tints: Partial<Record<ThemeId, TintId>>;
  tintHues?: Partial<Record<ThemeId, number>>;
  wallpaper?: string;
};

export type PageLayouts = {
  mobile: GridCard[] | null;
  desktop: GridCard[] | null;
};

export type PageDocument = {
  profile: ProfileData;
  theme: ThemeSettings;
  layouts: PageLayouts;
  widgets: WidgetMap;
};
