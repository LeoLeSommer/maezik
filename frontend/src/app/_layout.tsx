import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { Palette } from "@/constants/theme";
import { GluestackUIProvider } from "@/shared/components/ui/gluestack-ui-provider";

import "@/global.css";
import "@/i18n";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GluestackUIProvider mode="light">
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Palette.background },
          }}
        />
        <StatusBar style="dark" />
      </GluestackUIProvider>
    </GestureHandlerRootView>
  );
}
