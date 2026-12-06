import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import useTheme from "@/shared/hooks/useTheme";

export type ThemeButtonProps = {
  onPress: () => void;
};

export default function ThemeButton({ onPress }: ThemeButtonProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityLabel={t("theme.open")}
      accessibilityRole="button"
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full border border-border bg-card shadow-lg active:scale-95"
    >
      <Svg width={21} height={21} viewBox="0 0 24 24">
        <Path d="M12 3a9 9 0 0 0 0 18z" fill={colors.primary} />
        <Circle
          cx={12}
          cy={12}
          r={9}
          fill="none"
          stroke={colors.foreground}
          strokeWidth={1.6}
        />
      </Svg>
    </Pressable>
  );
}
