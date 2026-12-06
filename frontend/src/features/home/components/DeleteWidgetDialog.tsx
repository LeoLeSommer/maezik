import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Path, Svg } from "react-native-svg";

import useTheme from "@/shared/hooks/useTheme";

export type DeleteWidgetDialogProps = {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteWidgetDialog({
  visible,
  onCancel,
  onConfirm,
}: DeleteWidgetDialogProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View className="flex-1 items-center justify-center bg-black/40 p-6 max-w-screen">
        <Pressable
          accessible={false}
          className="absolute inset-0"
          onPress={onCancel}
        />

        <Animated.View
          accessibilityViewIsModal
          entering={FadeIn.duration(160)}
          className="w-full max-w-sm rounded-3xl border border-border bg-card p-5 shadow-lg"
        >
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10">
            <Svg fill="none" height={22} viewBox="0 0 24 24" width={22}>
              <Path
                d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-6 5v6m4-6v6"
                stroke={colors.destructive}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
              />
            </Svg>
          </View>

          <Text className="mt-4 text-lg font-semibold text-foreground">
            {t("home.deleteWidgetTitle")}
          </Text>
          <Text className="mt-1.5 text-sm leading-5 text-muted-foreground">
            {t("home.deleteWidgetMessage")}
          </Text>

          <View className="mt-5 flex-row gap-2">
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              className="h-11 flex-1 items-center justify-center rounded-xl bg-muted active:scale-[0.99]"
            >
              <Text className="text-sm font-semibold text-foreground">
                {t("home.deleteWidgetCancel")}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              className="h-11 flex-1 items-center justify-center rounded-xl bg-destructive active:scale-[0.99]"
            >
              <Text className="text-sm font-semibold text-white">
                {t("home.deleteWidgetConfirm")}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
