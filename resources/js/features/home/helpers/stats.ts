import { getLinkLabel } from "@/features/home/widgets/link/link";
import type { SupportedLanguage } from "@/i18n";
import type { PageDocument } from "@/shared/page/types";

export const STATS_RANGES = [7, 30, 90] as const;
export type StatsRange = (typeof STATS_RANGES)[number];

export type StatsData = {
  days: number;
  views: {
    total: number;
    series: { day: string; count: number }[];
  };
  referrers: { host: string; count: number }[];
  countries: { code: string; count: number }[];
  clicks: { card: string; count: number }[];
};

export async function fetchStats(
  slug: string,
  days: StatsRange,
  signal?: AbortSignal,
): Promise<StatsData> {
  const response = await fetch(
    `/${encodeURIComponent(slug)}/stats?days=${days}`,
    {
      headers: { accept: "application/json" },
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(`stats request failed: ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (!isStatsData(payload)) {
    throw new Error("invalid stats payload");
  }

  return payload;
}

export function formatCount(value: number, locale: SupportedLanguage): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US").format(
    value,
  );
}

export function countryName(code: string, locale: SupportedLanguage): string {
  if (code.trim() === "") {
    return code;
  }

  try {
    if (typeof Intl.DisplayNames === "function") {
      const names = new Intl.DisplayNames(
        [locale === "fr" ? "fr-FR" : "en-US"],
        { type: "region" },
      );

      return names.of(code) ?? code;
    }
  } catch {
    // Fall back to the raw country code when Intl.DisplayNames rejects the input.
  }

  return code;
}

export function cardLabel(
  document: PageDocument,
  cardId: string,
  fallback: string,
): string {
  const widget = document.widgets[cardId];

  if (widget?.type !== "link") {
    return fallback;
  }

  const label = getLinkLabel(widget);

  return label === "" ? fallback : label;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isCounted(
  value: unknown,
  key: string,
): value is Record<string, unknown> {
  return (
    isRecord(value) && typeof value[key] === "string" && isNumber(value.count)
  );
}

function isStatsData(value: unknown): value is StatsData {
  if (!isRecord(value) || !isNumber(value.days) || !isRecord(value.views)) {
    return false;
  }

  const views = value.views;

  return (
    isNumber(views.total) &&
    Array.isArray(views.series) &&
    views.series.every((point) => isCounted(point, "day")) &&
    Array.isArray(value.referrers) &&
    value.referrers.every((row) => isCounted(row, "host")) &&
    Array.isArray(value.countries) &&
    value.countries.every((row) => isCounted(row, "code")) &&
    Array.isArray(value.clicks) &&
    value.clicks.every((row) => isCounted(row, "card"))
  );
}
