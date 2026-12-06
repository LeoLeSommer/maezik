import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { GluestackUIProvider } from "@/shared/components/ui/gluestack-ui-provider";
import useTheme from "@/shared/hooks/useTheme";

export default function AppShell() {
  const { colors, mode } = useTheme();

  return (
    <GluestackUIProvider mode={mode}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
    </GluestackUIProvider>
  );
}
