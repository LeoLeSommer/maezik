"use client";

import { Link, useForm, usePage } from "@inertiajs/react";
import { useTranslation } from "react-i18next";

import { getLoginNotice } from "@/features/auth/helpers/login";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import AuthShell from "./AuthShell";

export default function LoginForm() {
  const { t } = useTranslation();
  const page = usePage();
  const { data, setData, post, processing, errors } = useForm({ email: "" });
  const { sent, error } = getLoginNotice(
    page.flash as Record<string, unknown> | undefined,
  );

  if (sent) {
    return (
      <AuthShell
        description={t("login.sentMessage")}
        title={t("login.sentTitle")}
      >
        <Link
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          href="/login"
        >
          {t("login.useAnotherEmail")}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell description={t("login.description")} title={t("login.title")}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          post("/login");
        }}
      >
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t("login.emailLabel")}</Label>
          <Input
            aria-invalid={errors.email ? true : undefined}
            autoComplete="email"
            id="email"
            name="email"
            onChange={(event) => setData("email", event.target.value)}
            placeholder={t("login.emailPlaceholder")}
            type="email"
            value={data.email}
          />
          {errors.email ? (
            <p className="text-sm text-destructive">{errors.email}</p>
          ) : null}
        </div>

        <Button disabled={processing} type="submit">
          {t("login.submit")}
        </Button>
      </form>
    </AuthShell>
  );
}
