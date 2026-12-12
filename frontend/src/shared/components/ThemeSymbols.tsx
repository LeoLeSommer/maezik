"use client";

import type { CSSProperties } from "react";

import HippieSymbolIcon from "@/shared/components/HippieSymbolIcon";
import PopPunkSymbolIcon from "@/shared/components/PopPunkSymbolIcon";
import { AMBIENCES, type AmbienceSymbol } from "@/shared/helpers/ambience";
import { HIPPIE_SCHEMES } from "@/shared/helpers/hippiePalette";
import { POP_PUNK_SCHEMES } from "@/shared/helpers/popPunkPalette";
import type { AmbienceId } from "@/shared/helpers/themeTokens";

export type ThemeSymbolsProps = {
  ambience: AmbienceId;
  compact: boolean;
};

const COMPACT_SCALE = 0.55;

function motionClassName(spec: AmbienceSymbol): string {
  if (spec.family === "popPunk") {
    return `theme-pop-${spec.motion ?? "drift"}`;
  }

  return `theme-hippie-${spec.motion ?? "float"}`;
}

function glyphClassName(spec: AmbienceSymbol) {
  return spec.spin ? "theme-symbol-spin h-full w-full" : "h-full w-full";
}

function iconStyle(spec: AmbienceSymbol): CSSProperties {
  return { transform: `rotate(${spec.rotate}deg)` };
}

function symbolStyle(spec: AmbienceSymbol, index: number, compact: boolean) {
  const size = spec.size * (compact ? COMPACT_SCALE : 1);

  return {
    "--amp": `${Math.round(size * 0.14)}px`,
    "--delay": spec.delay,
    "--duration": spec.duration,
    "--enter": `${(index % 10) * 0.06}s`,
    height: size,
    left: spec.left,
    opacity: spec.opacity,
    top: spec.top,
    width: size,
  } as CSSProperties;
}

export default function ThemeSymbols({ ambience, compact }: ThemeSymbolsProps) {
  const specs = AMBIENCES[ambience].symbols.filter(
    (_, index) => !compact || index % 2 === 0,
  );

  return (
    <div aria-hidden className="absolute inset-0">
      {specs.map((spec, index) => (
        <span
          aria-hidden
          className={`${motionClassName(spec)} absolute`}
          key={`${spec.family}-${spec.kind}-${spec.left}-${spec.top}`}
          style={symbolStyle(spec, index, compact)}
        >
          <span className="block h-full w-full" style={iconStyle(spec)}>
            {spec.family === "popPunk" ? (
              <PopPunkSymbolIcon
                className={glyphClassName(spec)}
                kind={spec.kind}
                palette={POP_PUNK_SCHEMES[spec.scheme ?? "riot"]}
              />
            ) : (
              <HippieSymbolIcon
                className={glyphClassName(spec)}
                kind={spec.kind}
                palette={HIPPIE_SCHEMES[spec.scheme ?? "candy"]}
              />
            )}
          </span>
        </span>
      ))}
    </div>
  );
}
