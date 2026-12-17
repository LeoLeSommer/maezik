"use client";

import { Link } from "@inertiajs/react";
import { ChevronRight, ImagePlus, Lock, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { pickWallpaperAsync } from "@/features/home/helpers/wallpaperPicker";
import { Button } from "@/shared/components/ui/button";
import useMediaUrl from "@/shared/hooks/useMediaUrl";
import usePremium from "@/shared/hooks/usePremium";
import useTheme from "@/shared/hooks/useTheme";

export default function WallpaperPicker() {
  const { t } = useTranslation();
  const premium = usePremium();
  const { wallpaper, setWallpaper } = useTheme();
  const { url } = useMediaUrl(wallpaper ?? undefined);

  if (!premium) {
    return (
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {t("theme.wallpaperLabel")}
          </h2>

          <span className="flex shrink-0 items-center gap-1 rounded-full border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            <Lock aria-hidden className="size-3" />
            {t("theme.premiumBadge")}
          </span>
        </div>

        <Link
          className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          href="/premium"
        >
          <span>{t("theme.premiumLocked")}</span>
          <ChevronRight aria-hidden className="text-muted-foreground" />
        </Link>
      </section>
    );
  }

  const replaceWallpaper = async () => {
    const picked = await pickWallpaperAsync();

    if (!picked) {
      return;
    }

    setWallpaper(picked.uri);
  };

  const removeWallpaper = () => {
    setWallpaper(null);
  };

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-foreground">
        {t("theme.wallpaperLabel")}
      </h2>

      {url !== "" ? (
        <div
          aria-hidden
          className="h-24 w-full rounded-2xl border border-border bg-cover bg-center"
          style={{ backgroundImage: `url(${url})` }}
        />
      ) : null}

      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={() => void replaceWallpaper()}
          type="button"
          variant="outline"
        >
          <ImagePlus />
          {t("theme.wallpaperChoose")}
        </Button>

        <Button
          disabled={wallpaper === null}
          onClick={removeWallpaper}
          type="button"
          variant="ghost"
        >
          <Trash2 />
          {t("theme.wallpaperRemove")}
        </Button>
      </div>
    </section>
  );
}
