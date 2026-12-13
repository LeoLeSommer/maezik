import type { ThemeColors } from "@/themes/themeTypes";

export function tintBackdrop(colors: ThemeColors): string {
  return `radial-gradient(120% 110% at 10% 0%, ${colors.primary}33, transparent 62%), radial-gradient(90% 90% at 100% 100%, ${colors.surface}BB, transparent 68%)`;
}
