import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { pickContrastColor } from "@/shared/helpers/themeColor";
import { getTint, type TintId } from "@/shared/helpers/themeTokens";
import useTheme from "@/shared/hooks/useTheme";

export type TintSwatchProps = {
  tintId: TintId;
  selected: boolean;
  onPress: () => void;
};

export default function TintSwatch({
  tintId,
  selected,
  onPress,
}: TintSwatchProps) {
  const { t } = useTranslation();
  const { mode } = useTheme();
  const tint = getTint(tintId);
  const color = tint[mode];

  return (
    <Pressable
      accessibilityLabel={t(tint.labelKey)}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full active:scale-90"
    >
      <View
        className={`h-11 w-11 items-center justify-center rounded-full border-2 ${
          selected ? "border-primary" : "border-transparent"
        }`}
      >
        <View
          style={{ backgroundColor: color }}
          className="h-8 w-8 items-center justify-center rounded-full"
        >
          {selected ? (
            <Text
              aria-hidden
              style={{ color: pickContrastColor(color) }}
              className="text-sm font-bold"
            >
              ✓
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
