import { GestureHandlerRootView } from "react-native-gesture-handler";

import AppShell from "@/shared/components/AppShell";
import ThemeProvider from "@/shared/components/ThemeProvider";

import "@/global.css";
import "@/i18n";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
