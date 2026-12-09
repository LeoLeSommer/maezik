"use client";

import { Particles, ParticlesProvider } from "@tsparticles/react";
import { useMemo } from "react";

import {
  getParticleOptions,
  initParticles,
} from "@/shared/helpers/particleOptions";
import type { ThemeEntry } from "@/shared/helpers/themeTokens";

export type ThemeParticlesProps = {
  theme: ThemeEntry;
  compact: boolean;
};

export default function ThemeParticles({
  theme,
  compact,
}: ThemeParticlesProps) {
  const options = useMemo(
    () => getParticleOptions(theme, { compact }),
    [compact, theme],
  );

  if (!options) {
    return null;
  }

  return (
    <ParticlesProvider init={initParticles}>
      <Particles
        className="h-full w-full"
        id={`theme-particles-${theme.id}`}
        options={options}
      />
    </ParticlesProvider>
  );
}
