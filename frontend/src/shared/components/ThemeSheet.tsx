import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ThemeModeCard from "@/shared/components/ThemeModeCard";
import TintSwatch from "@/shared/components/TintSwatch";
import {
  BottomSheet,
  BottomSheetBackdrop,
  BottomSheetContent,
  BottomSheetDragIndicator,
  BottomSheetPortal,
  type BottomSheetRef,
} from "@/shared/components/ui/bottomsheet";
import { THEMES, TINTS } from "@/shared/helpers/themeTokens";
import useTheme from "@/shared/hooks/useTheme";

export type ThemeSheetProps = {
  visible: boolean;
  onClose: () => void;
};

export default function ThemeSheet({ visible, onClose }: ThemeSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { themeId, tintId, setTheme, setTint } = useTheme();
  const sheetRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    if (visible) {
      sheetRef.current?.open();
    } else {
      sheetRef.current?.close();
    }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onClose();
        return true;
      },
    );

    return () => subscription.remove();
  }, [visible, onClose]);

  return (
    <BottomSheet ref={sheetRef} onClose={onClose}>
      <BottomSheetPortal
        backdropComponent={BottomSheetBackdrop}
        handleComponent={BottomSheetDragIndicator}
        enablePanDownToClose
        enableDynamicSizing
      >
        <BottomSheetContent
          className="px-5 pt-1"
          style={{ paddingBottom: Math.max(insets.bottom, 20) }}
        >
          <View className="w-full max-w-[520px] self-center">
            <Text className="text-xl font-semibold text-foreground">
              {t("theme.title")}
            </Text>
            <Text className="mt-1 text-xs leading-4 text-muted-foreground">
              {t("theme.subtitle")}
            </Text>

            <View className="mt-5 flex-row flex-wrap justify-between gap-y-3">
              {THEMES.map((theme) => (
                <ThemeModeCard
                  key={theme.id}
                  selected={theme.id === themeId}
                  themeId={theme.id}
                  tintId={tintId}
                  onPress={() => setTheme(theme.id)}
                />
              ))}
            </View>

            <Text className="mt-6 text-sm font-semibold text-foreground">
              {t("theme.tintLabel")}
            </Text>

            <View className="mt-3 flex-row flex-wrap justify-between gap-y-3">
              {TINTS.map((tint) => (
                <TintSwatch
                  key={tint.id}
                  selected={tint.id === tintId}
                  tintId={tint.id}
                  onPress={() => setTint(tint.id)}
                />
              ))}
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              className="mt-6 h-12 items-center justify-center rounded-2xl bg-muted active:scale-[0.99]"
            >
              <Text className="text-sm font-semibold text-foreground">
                {t("theme.close")}
              </Text>
            </Pressable>
          </View>
        </BottomSheetContent>
      </BottomSheetPortal>
    </BottomSheet>
  );
}
