"use client";

import { useTranslation } from "react-i18next";

import {
  getBandcampBackgroundColor,
  getBandcampEmbedUrl,
  type BandcampEmbedOptions,
} from "@/features/home/widgets/bandcamp/bandcamp";
import useTheme from "@/shared/hooks/useTheme";

export type BandcampEmbedProps = Omit<
  BandcampEmbedOptions,
  "background" | "accent"
>;

export default function BandcampEmbed({
  itemId,
  itemType,
  size,
}: BandcampEmbedProps) {
  const { t } = useTranslation();
  const { colors, mode } = useTheme();

  // Bandcamp paints a white canvas under its fixed-height player in dark color schemes.
  return (
    <iframe
      allow="encrypted-media"
      className="h-full w-full border-0"
      style={{ colorScheme: "light" }}
      src={getBandcampEmbedUrl({
        accent: colors.primary,
        background: getBandcampBackgroundColor(mode),
        itemId,
        itemType,
        size,
      })}
      title={t("home.widgets.bandcamp.playerLabel")}
    />
  );
}
