"use client";

import type { CSSProperties } from "react";

import type { SymbolPlacement } from "@/themes/kit/symbolTypes";

const COMPACT_SCALE = 0.55;

export type SymbolCloudProps<TSymbol extends SymbolPlacement> = {
  symbols: readonly TSymbol[];
  compact: boolean;
  motionClassName: (symbol: TSymbol) => string;
  glyphImage: (symbol: TSymbol) => string;
};

function glyphClassName(symbol: SymbolPlacement): string {
  return symbol.spin
    ? "theme-symbol-spin block h-full w-full"
    : "block h-full w-full";
}

function symbolStyle(symbol: SymbolPlacement, index: number, compact: boolean) {
  const size = symbol.size * (compact ? COMPACT_SCALE : 1);

  return {
    "--amp": `${Math.round(size * 0.14)}px`,
    "--delay": symbol.delay,
    "--duration": symbol.duration,
    "--enter": `${(index % 10) * 0.06}s`,
    height: size,
    left: symbol.left,
    opacity: symbol.opacity,
    top: symbol.top,
    width: size,
  } as CSSProperties;
}

export default function SymbolCloud<TSymbol extends SymbolPlacement>({
  symbols,
  compact,
  motionClassName,
  glyphImage,
}: SymbolCloudProps<TSymbol>) {
  const visible = symbols.filter((_, index) => !compact || index % 2 === 0);

  return (
    <div aria-hidden className="absolute inset-0">
      {visible.map((symbol, index) => (
        <span
          aria-hidden
          className={`${motionClassName(symbol)} absolute`}
          key={`${symbol.left}-${symbol.top}-${index}`}
          style={symbolStyle(symbol, index, compact)}
        >
          <span
            className="block h-full w-full"
            style={{ transform: `rotate(${symbol.rotate}deg)` }}
          >
            <img
              alt=""
              className={glyphClassName(symbol)}
              draggable={false}
              src={glyphImage(symbol)}
            />
          </span>
        </span>
      ))}
    </div>
  );
}
