"use client";

import { Link } from "@inertiajs/react";
import { cn } from "cn";
import { LayoutGrid, Link2, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { buttonVariants } from "@/shared/components/ui/button";

export type ShowcasePage = {
  slug: string;
  name: string;
  description: string;
};

const STEPS = [
  { key: "address", Icon: Link2 },
  { key: "compose", Icon: LayoutGrid },
  { key: "share", Icon: Share2 },
] as const;

export default function LandingContent({
  dashboardHref,
  hasPage,
  showcase,
}: {
  dashboardHref: string | null;
  hasPage: boolean;
  showcase: ShowcasePage[];
}) {
  const { t } = useTranslation();

  return (
    <main className="relative z-10 flex min-h-dvh flex-col items-center gap-12 px-4 py-16 text-center text-foreground">
      <div className="flex max-w-2xl flex-col items-center gap-3">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {t("landing.title")}
        </h1>
        <p className="text-lg font-medium text-muted-foreground">
          {t("landing.tagline")}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("landing.description")}
        </p>
        <Link
          className={cn(buttonVariants({ size: "lg" }), "mt-3")}
          href={dashboardHref ?? "/login"}
        >
          {t(hasPage ? "landing.cta.mine" : "landing.cta.create")}
        </Link>
      </div>

      <section className="grid w-full max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
        {STEPS.map(({ key, Icon }) => (
          <div
            key={key}
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-6"
          >
            <Icon aria-hidden="true" className="size-6 text-muted-foreground" />
            <h2 className="font-medium">{t(`landing.steps.${key}.title`)}</h2>
            <p className="text-sm text-muted-foreground">
              {t(`landing.steps.${key}.description`)}
            </p>
          </div>
        ))}
      </section>

      {showcase.length > 0 && (
        <section className="flex w-full max-w-4xl flex-col items-center gap-4">
          <h2 className="text-xl font-semibold">
            {t("landing.showcase.title")}
          </h2>
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showcase.map((page) => (
              <Link
                key={page.slug}
                className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:bg-accent"
                href={`/${page.slug}`}
              >
                <span className="font-medium">{page.name || page.slug}</span>
                {page.description && (
                  <span className="line-clamp-2 text-sm text-muted-foreground">
                    {page.description}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Link
        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        href="/premium"
      >
        {t("landing.premium")}
      </Link>
    </main>
  );
}
