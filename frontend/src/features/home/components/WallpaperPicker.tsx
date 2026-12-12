"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { pickWallpaperAsync } from "@/features/home/helpers/wallpaperPicker";
import { deleteMedia } from "@/lib/storage/mediaStore";
import { Button } from "@/shared/components/ui/button";
import useMediaUrl from "@/shared/hooks/useMediaUrl";
import useTheme from "@/shared/hooks/useTheme";

export default function WallpaperPicker() {
  const { t } = useTranslation();
  const { wallpaper, setWallpaper } = useTheme();
  const { url } = useMediaUrl(wallpaper ?? undefined);

  const replaceWallpaper = async () => {
    const picked = await pickWallpaperAsync();

    if (!picked) {
      return;
    }

    const previous = wallpaper;

    setWallpaper(picked.uri);

    if (previous !== null) {
      void deleteMedia(previous);
    }
  };

  const removeWallpaper = () => {
    const previous = wallpaper;

    setWallpaper(null);

    if (previous !== null) {
      void deleteMedia(previous);
    }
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
