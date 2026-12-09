"use client";

import dynamic from "next/dynamic";

import ThemeSymbols from "@/shared/components/ThemeSymbols";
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

  const usesSymbols =
    theme.ambience === "glitch" || theme.ambience === "petals";
  const isHippie = theme.ambience === "petals";

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {isHippie ? (
        <>
          <span className="theme-hippie-rays" />
          <span className="theme-hippie-dots absolute inset-0" />
        </>
      ) : null}

      {usesSymbols ? (
        <ThemeSymbols compact={width < 640} theme={theme} />
      ) : (
        <ThemeParticles compact={width < 640} theme={theme} />
      )}
    </div>
  );
}
