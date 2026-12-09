"use client";

import { Disc3 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { getBandcampBackgroundColor } from "@/features/home/helpers/bandcamp";
import type { CardSize } from "@/features/home/helpers/gridLayout";
import type { BandcampWidgetData } from "@/features/home/helpers/widgets";
import useTheme from "@/shared/hooks/useTheme";

import BandcampEmbed from "./BandcampEmbed";

const WIDE_EMBED_HEIGHT = 120;

export type BandcampWidgetProps = {
  widget: BandcampWidgetData;
  size: CardSize;
  editing: boolean;
};

export default function BandcampWidget({
  widget,
  size,
  editing,
}: BandcampWidgetProps) {
  const { t } = useTranslation();
  const { mode } = useTheme();
  const surfaceColor = getBandcampBackgroundColor(mode);

  if (widget.itemId === "") {
    const isInvalid = editing && widget.url !== "";

    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-1 bg-muted px-3 text-center">
        <Disc3 className="size-6 text-muted-foreground" strokeWidth={1.8} />
        <span className="text-sm font-semibold text-muted-foreground">
          {isInvalid
            ? t("home.bandcampWidgetInvalid")
            : t("home.bandcampWidgetEmpty")}
        </span>
        <span className="text-xs text-muted-foreground">
          {isInvalid
            ? t("home.bandcampWidgetInvalidHint")
            : t("home.bandcampWidgetEmptyHint")}
        </span>
      </div>
    );
  }

  if (size === "4x2") {
    return (
      <div
        className={`flex h-full w-full items-center justify-center overflow-hidden ${
          editing ? "pointer-events-none" : ""
        }`}
        style={{ backgroundColor: surfaceColor }}
      >
        <div
          className="relative max-h-full w-full"
          style={{ height: WIDE_EMBED_HEIGHT }}
        >
          <BandcampEmbed
            itemId={widget.itemId}
            itemType={widget.itemType}
            size={size}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: `inset 0 0 0 1px ${surfaceColor}` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 ${editing ? "pointer-events-none" : ""}`}>
      <BandcampEmbed
        itemId={widget.itemId}
        itemType={widget.itemType}
        size={size}
      />
    </div>
  );
}
