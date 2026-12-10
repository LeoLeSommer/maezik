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

export type ThemeBackdropProps = {
  contained?: boolean;
};

export default function ThemeBackdrop({
  contained = false,
}: ThemeBackdropProps) {
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotion();
  const width = useViewportWidth();
  const { theme } = useTheme();

  if (!hydrated || reducedMotion || !theme.ambience) {
    return null;
  }

  const usesSymbols = theme.ambience === "zine" || theme.ambience === "petals";
  const isPopPunk = theme.ambience === "zine";
  const isHippie = theme.ambience === "petals";
  const compact = contained || width < 640;

  return (
    <div
      aria-hidden
      className={
        "pointer-events-none z-0 overflow-hidden " +
        (contained
          ? "theme-ambience-contained absolute inset-0"
          : "fixed inset-0")
      }
    >
      {isPopPunk ? (
        <>
          <span className="theme-pop-cracks absolute inset-0" />
          <span className="theme-pop-cracks-accent absolute inset-0" />
          <span className="theme-pop-grain absolute inset-0" />
        </>
      ) : null}

      {isHippie ? (
        <>
          <span className="theme-hippie-rays" />
          <span className="theme-hippie-dots absolute inset-0" />
        </>
      ) : null}

      {usesSymbols ? (
        <ThemeSymbols compact={compact} theme={theme} />
      ) : (
        <ThemeParticles compact={compact} theme={theme} />
      )}
    </div>
  );
}
