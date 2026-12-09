"use client";

import dynamic from "next/dynamic";

import useHydrated from "@/shared/hooks/useHydrated";
import useReducedMotion from "@/shared/hooks/useReducedMotion";
import useTheme from "@/shared/hooks/useTheme";
import useViewportWidth from "@/shared/hooks/useViewportWidth";

const ThemeParticles = dynamic(
  () => import("@/shared/components/ThemeParticles"),
  { ssr: false },
);

export default function ThemeBackdrop() {
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotion();
  const width = useViewportWidth();
  const { theme } = useTheme();

  if (!hydrated || reducedMotion || !theme.ambience) {
    return null;
  }

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      <ThemeParticles compact={width < 640} theme={theme} />
    </div>
  );
}
