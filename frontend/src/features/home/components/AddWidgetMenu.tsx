import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Path, Svg } from "react-native-svg";

import { Palette } from "@/constants/theme";
import type { HomeWidget } from "@/features/home/helpers/widgets";

export type AddWidgetType = HomeWidget["type"];

type AddWidgetOption = {
  type: AddWidgetType;
  labelKey: string;
  hintKey: string;
  icon: ReactNode;
};

const OPTIONS: AddWidgetOption[] = [
  {
    type: "text",
    labelKey: "home.addWidgetText",
    hintKey: "home.addWidgetTextHint",
    icon: (
      <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
        <Path
          d="M4 7V4h16v3M9 20h6M12 4v16"
          stroke={Palette.surfaceForeground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    ),
  },
  {
    type: "link",
    labelKey: "home.addWidgetLink",
    hintKey: "home.addWidgetLinkHint",
    icon: (
      <Svg fill="none" height={20} viewBox="0 0 24 24" width={20}>
        <Path
          d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
          stroke={Palette.surfaceForeground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
        <Path
          d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
          stroke={Palette.surfaceForeground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        />
      </Svg>
    ),
  },
];

export type AddWidgetMenuProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (type: AddWidgetType) => void;
};

export default function AddWidgetMenu({
  visible,
  onClose,
  onSelect,
}: AddWidgetMenuProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View className="flex-1 justify-end bg-black/40">
        <Pressable accessible={false} className="flex-1" onPress={onClose} />

        <Animated.View
          entering={FadeInDown.duration(200)}
          className="w-full self-center rounded-t-3xl border border-border bg-card px-5 pt-3"
          style={{
            maxWidth: 480,
            paddingBottom: Math.max(insets.bottom, 20),
          }}
        >
          <View className="mb-5 h-1 w-10 self-center rounded-full bg-border" />

          <Text className="text-xl font-semibold text-foreground">
            {t("home.addWidget")}
          </Text>

          <View className="mt-5 flex-row gap-3">
            {OPTIONS.map((option) => (
              <Pressable
                key={option.type}
                accessibilityLabel={t(option.labelKey)}
                accessibilityRole="button"
                onPress={() => onSelect(option.type)}
                className="flex-1 gap-3 rounded-2xl border border-border bg-background p-4 active:scale-[0.98] active:bg-muted"
              >
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-surface">
                  {option.icon}
                </View>

                <View className="gap-0.5">
                  <Text className="text-base font-semibold text-foreground">
                    {t(option.labelKey)}
                  </Text>
                  <Text className="text-xs leading-4 text-muted-foreground">
                    {t(option.hintKey)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="mt-3 h-12 items-center justify-center rounded-2xl bg-muted active:scale-[0.99]"
          >
            <Text className="text-sm font-semibold text-foreground">
              {t("home.addWidgetCancel")}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}
