"use client";

import HippieSymbolIcon from "@/themes/hippie/HippieSymbolIcon";
import { HIPPIE_SCHEMES } from "@/themes/hippie/palette";
import { HIPPIE_VISUALS } from "@/themes/hippie/visuals";

export default function HippieProfileDecoration() {
  const { profile } = HIPPIE_VISUALS;

  return (
    <>
      {profile.symbols.map((symbol) => (
        <HippieSymbolIcon
          aria-hidden
          className={symbol.className}
          key={`${symbol.kind}-${symbol.className}`}
          kind={symbol.kind}
          palette={HIPPIE_SCHEMES[symbol.scheme]}
        />
      ))}

      {profile.stripe ? (
        <span
          aria-hidden
          className="theme-profile-stripe pointer-events-none absolute inset-x-0 bottom-0 h-3"
        />
      ) : null}
    </>
  );
}
