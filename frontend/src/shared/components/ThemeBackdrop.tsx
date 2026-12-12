"use client";

import ThemeSymbols from "@/shared/components/ThemeSymbols";
import { AMBIENCES } from "@/shared/helpers/ambience";
import useHydrated from "@/shared/hooks/useHydrated";
import useReducedMotion from "@/shared/hooks/useReducedMotion";
import useTheme from "@/shared/hooks/useTheme";
import useViewportWidth from "@/shared/hooks/useViewportWidth";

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
  const ambience = theme.ambience;

  if (!hydrated || reducedMotion || !ambience) {
    return null;
  }

  const compact = contained || width < 640;
  const spec = AMBIENCES[ambience];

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
      {spec.layers.map((layer) => (
        <span className={layer} key={layer} />
      ))}

      <ThemeSymbols ambience={ambience} compact={compact} />
    </div>
  );
}
