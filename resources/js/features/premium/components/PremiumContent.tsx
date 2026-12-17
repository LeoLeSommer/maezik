"use client";

import { Link } from "@inertiajs/react";
import { Check } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { CheckoutInterval } from "@/features/premium/helpers/premiumApi";
import {
  openPortal,
  startCheckout,
} from "@/features/premium/helpers/premiumApi";
import type { PremiumAccount } from "@/features/premium/types";
import type { SupportedLanguage } from "@/i18n";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";

export type PremiumContentProps = {
  locale: SupportedLanguage;
  premium: boolean;
  account: PremiumAccount | null;
  signedIn: boolean;
};

type PendingAction = CheckoutInterval | "portal" | null;

const OFFERS = [
  {
    interval: "monthly",
    nameKey: "premium.offers.monthly",
    priceKey: "premium.price.monthly",
    annual: false,
  },
  {
    interval: "annual",
    nameKey: "premium.offers.annual",
    priceKey: "premium.price.annual",
    annual: true,
  },
] as const;

const BENEFITS = [
  "premium.benefits.themes",
  "premium.benefits.wallpapers",
  "premium.benefits.video",
  "premium.benefits.gallery",
  "premium.benefits.stats",
  "premium.benefits.badge",
] as const;

function formatDate(value: string | null, locale: SupportedLanguage): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function PremiumContent({
  locale,
  premium,
  account,
  signedIn,
}: PremiumContentProps) {
  const { t } = useTranslation();
  const [pending, setPending] = useState<PendingAction>(null);
  const [unavailable, setUnavailable] = useState(false);
  const periodEnd = formatDate(account?.currentPeriodEnd ?? null, locale);

  const redirect = async (action: PendingAction) => {
    if (!action || pending !== null) {
      return;
    }

    setPending(action);
    setUnavailable(false);
    const url = await (
      action === "portal" ? openPortal() : startCheckout(action)
    ).catch(() => null);

    if (url) {
      window.location.assign(url);
      return;
    }

    setPending(null);
    setUnavailable(true);
  };

  const statusKey = account?.cancelAtPeriodEnd
    ? periodEnd
      ? "premium.status.endsOn"
      : "premium.status.active"
    : account?.status === "trialing" && periodEnd
      ? "premium.status.trialUntil"
      : "premium.status.active";

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:py-14">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            {t("premium.title")}
          </h1>
          <p className="text-base text-muted-foreground">
            {t("premium.pitch")}
          </p>
        </header>

        {unavailable ? (
          <Alert variant="destructive">
            <AlertDescription>{t("premium.unavailable")}</AlertDescription>
          </Alert>
        ) : null}

        {premium ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("premium.status.title")}</CardTitle>
              <p className="text-lg font-semibold text-foreground">
                {t(statusKey, { date: periodEnd })}
              </p>
            </CardHeader>
            <CardFooter>
              <Button
                className="w-full sm:w-auto"
                disabled={pending !== null}
                onClick={() => {
                  void redirect("portal");
                }}
                type="button"
              >
                {t("premium.status.manage")}
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-2">
              {OFFERS.map((offer) => (
                <Card className="h-full" key={offer.interval}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle>{t(offer.nameKey)}</CardTitle>
                      {offer.annual ? (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                          {t("premium.price.annualSaving")}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-3xl font-semibold tracking-tight">
                      {t(offer.priceKey)}
                    </p>
                    {offer.annual ? (
                      <p className="text-sm text-muted-foreground">
                        {t("premium.price.annualEquivalent")}
                      </p>
                    ) : null}
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground">
                      {t("premium.trialNote")}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full"
                      disabled={!signedIn || pending !== null}
                      onClick={() => {
                        void redirect(offer.interval);
                      }}
                      type="button"
                    >
                      {t("premium.tryOffer", {
                        price: t(offer.priceKey),
                      })}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </section>

            {signedIn ? null : (
              <p className="text-sm text-muted-foreground">
                {t("premium.loginPrompt")}{" "}
                <Link
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                  href="/login"
                >
                  {t("premium.loginLink")}
                </Link>
              </p>
            )}

            <p className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
              {t("premium.founderNote")}
            </p>
          </>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">
            {t("premium.benefits.title")}
          </h2>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            {BENEFITS.map((key) => (
              <li className="flex items-start gap-2" key={key}>
                <Check
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-foreground"
                />
                <span>{t(key)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
