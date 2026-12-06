import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { getTheme, resolveThemeColors } from "@/shared/helpers/themeTokens";
import type { ThemeId, TintId } from "@/shared/helpers/themeTokens";

export type ThemeModeCardProps = {
  themeId: ThemeId;
  tintId: TintId;
  selected: boolean;
  onPress: () => void;
};

export default function ThemeModeCard({
  themeId,
  tintId,
  selected,
  onPress,
}: ThemeModeCardProps) {
  const { t } = useTranslation();
  const theme = getTheme(themeId);
  const colors = resolveThemeColors(themeId, tintId);

  return (
    <Pressable
      accessibilityLabel={t(theme.labelKey)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`w-[48%] gap-2.5 rounded-2xl border p-2.5 active:scale-[0.98] ${
        selected ? "border-primary bg-surface" : "border-border bg-background"
      }`}
    >
      <View
        style={{ backgroundColor: colors.background }}
        className="h-24 justify-center rounded-xl px-3"
      >
        <View
          style={{
            backgroundColor: colors.card,
            shadowColor: colors.shadow,
          }}
          className="rounded-lg p-2.5 shadow-sm"
        >
          <View className="flex-row items-center gap-2">
            <View
              style={{ backgroundColor: colors.primary }}
              className="h-5 w-5 rounded-full"
            />
            <View className="flex-1 gap-1">
              <View
                style={{ backgroundColor: colors.foreground }}
                className="h-1.5 w-3/4 rounded-full opacity-80"
              />
              <View
                style={{ backgroundColor: colors.mutedForeground }}
                className="h-1.5 w-1/2 rounded-full opacity-60"
              />
            </View>
          </View>
        </View>

        <Text
          aria-hidden
          style={{ color: colors.foreground }}
          className="mt-2 text-right text-xs font-semibold"
        >
          Aa
        </Text>
      </View>

      <View className="flex-row items-center justify-between px-1">
        <Text
          className={`text-sm font-semibold ${
            selected ? "text-primary" : "text-foreground"
          }`}
        >
          {t(theme.labelKey)}
        </Text>

        <View
          className={`h-5 w-5 items-center justify-center rounded-full ${
            selected ? "bg-primary" : "border border-border"
          }`}
        >
          {selected ? (
            <Text className="text-[10px] font-bold text-primary-foreground">
              ✓
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
