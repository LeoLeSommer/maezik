import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";

import type { ThemeEntry } from "@/shared/helpers/themeTokens";

const SNOW_COLORS = ["#FFFFFF", "#F8FAFC", "#FDE68A"];
const STAR_COLORS = ["#FFFFFF", "#C4B5FD", "#67E8F9"];

const NO_INTERACTIVITY: ISourceOptions["interactivity"] = {
  events: {
    onClick: { enable: false },
    onHover: { enable: false },
  },
};

export async function initParticles(engine: Engine): Promise<void> {
  await loadSlim(engine);
}

export function getParticleOptions(
  theme: ThemeEntry,
  { compact }: { compact: boolean },
): ISourceOptions | null {
  if (theme.ambience === "snow") {
    return {
      detectRetina: true,
      fpsLimit: 60,
      fullScreen: { enable: false },
      interactivity: NO_INTERACTIVITY,
      particles: {
        color: { value: SNOW_COLORS },
        move: {
          direction: "bottom",
          enable: true,
          outModes: { default: "out" },
          speed: { max: 1.6, min: 0.4 },
          straight: false,
        },
        number: {
          density: { enable: true, height: 900, width: 900 },
          value: compact ? 32 : 55,
        },
        opacity: { value: { max: 0.85, min: 0.25 } },
        shape: { type: "circle" },
        size: { value: { max: 2.6, min: 0.6 } },
      },
    };
  }

  if (theme.ambience === "stars") {
    return {
      detectRetina: true,
      fpsLimit: 60,
      fullScreen: { enable: false },
      interactivity: NO_INTERACTIVITY,
      particles: {
        color: { value: STAR_COLORS },
        move: {
          direction: "none",
          enable: true,
          outModes: { default: "bounce" },
          random: true,
          speed: 0.12,
          straight: false,
        },
        number: {
          density: { enable: true, height: 900, width: 900 },
          value: compact ? 50 : 90,
        },
        opacity: {
          animation: { enable: true, speed: 0.6, sync: false },
          value: { max: 0.9, min: 0.15 },
        },
        shape: { type: "circle" },
        size: { value: { max: 1.8, min: 0.4 } },
      },
    };
  }

  return null;
}
