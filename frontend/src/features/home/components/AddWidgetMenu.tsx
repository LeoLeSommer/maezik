import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import WidgetTypeIcon from "@/features/home/components/widgets/WidgetTypeIcon";
import {
  ADD_WIDGET_OPTIONS,
  type AddWidgetType,
} from "@/features/home/helpers/addWidget";
import {
  BottomSheet,
  BottomSheetBackdrop,
  BottomSheetContent,
  BottomSheetDragIndicator,
  BottomSheetPortal,
  type BottomSheetRef,
} from "@/shared/components/ui/bottomsheet";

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
          <Text className="text-xl font-semibold text-foreground">
            {t("home.addWidget")}
          </Text>

          <View className="mt-5 flex-row flex-wrap justify-between gap-y-3">
            {ADD_WIDGET_OPTIONS.map((option) => (
              <Pressable
                key={option.type}
                accessibilityLabel={t(option.labelKey)}
                accessibilityRole="button"
                onPress={() => onSelect(option.type)}
                className="w-[48%] gap-3 rounded-2xl border border-border bg-background p-4 active:scale-[0.98] active:bg-muted"
              >
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-surface">
                  <WidgetTypeIcon type={option.type} />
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
        </BottomSheetContent>
      </BottomSheetPortal>
    </BottomSheet>
  );
}
