"use client";

import { useForm } from "@inertiajs/react";
import { useTranslation } from "react-i18next";

import { slugPreviewUrl } from "@/features/auth/helpers/slug";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import AuthShell from "./AuthShell";

export type SlugFormProps = {
  baseUrl: string;
};

export default function SlugForm({ baseUrl }: SlugFormProps) {
  const { t } = useTranslation();
  const { data, setData, post, processing, errors } = useForm({ slug: "" });

  return (
    <AuthShell description={t("slug.description")} title={t("slug.title")}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          post("/onboarding/slug");
        }}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">{t("slug.label")}</Label>
          <Input
            aria-invalid={errors.slug ? true : undefined}
            autoCapitalize="none"
            autoComplete="off"
            id="slug"
            name="slug"
            onChange={(event) => setData("slug", event.target.value)}
            placeholder={t("slug.placeholder")}
            spellCheck={false}
            type="text"
            value={data.slug}
          />
          {errors.slug ? (
            <p className="text-sm text-destructive">{errors.slug}</p>
          ) : null}
          <p className="text-xs break-all text-muted-foreground">
            {t("slug.preview")} {slugPreviewUrl(baseUrl, data.slug)}
          </p>
        </div>

        <Button disabled={processing} type="submit">
          {t("slug.submit")}
        </Button>
      </form>
    </AuthShell>
  );
}
