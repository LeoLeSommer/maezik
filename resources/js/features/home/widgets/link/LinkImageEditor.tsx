"use client";

import { Globe, Image as ImageIcon, ImagePlus, Upload } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import ImageCropDialog from "@/features/home/components/ImageCropDialog";
import { pickLinkImageAsync } from "@/features/home/widgets/link/imagePicker";
import { getFaviconUrl } from "@/features/home/widgets/link/link";
import LinkIcon from "@/features/home/widgets/link/LinkIcon";
import type {
  LinkWidgetData,
  LinkWidgetImage,
} from "@/features/home/widgets/link/types";
import ButtonGroup from "@/shared/components/ButtonGroup";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

type ImageSource = "favicon" | "custom";

export type LinkImageEditorProps = {
  url: string;
  label: string;
  image?: LinkWidgetImage;
  onCancel: () => void;
  onApply: (image?: LinkWidgetImage) => void;
};

export default function LinkImageEditor({
  url,
  label,
  image,
  onCancel,
  onApply,
}: LinkImageEditorProps) {
  const { t } = useTranslation();
  const faviconUri = getFaviconUrl(url);
  const [source, setSource] = useState<ImageSource>(
    image ? "custom" : "favicon",
  );
  const [draft, setDraft] = useState<LinkWidgetImage | undefined>(image);
  const [pendingUri, setPendingUri] = useState<string | null>(null);

  const handlePick = async () => {
    try {
      const picked = await pickLinkImageAsync();

      if (picked) {
        setPendingUri(picked.uri);
      }
    } catch {
      // Keep the current image when the picker cannot open.
    }
  };

  if (pendingUri !== null) {
    return (
      <ImageCropDialog
        key={pendingUri}
        description={t("home.imageCropHint")}
        frameAspectRatio={1}
        onApply={(crop) => {
          setDraft({
            uri: pendingUri,
            scale: crop.scale,
            offsetX: crop.offsetX,
            offsetY: crop.offsetY,
          });
          setSource("custom");
          setPendingUri(null);
        }}
        onCancel={() => setPendingUri(null)}
        shape="rounded"
        title={t("home.widgets.image.editorTitle")}
        uri={pendingUri}
      />
    );
  }

  const previewWidget: LinkWidgetData = {
    type: "link",
    url,
    label,
    image: draft,
  };
  const faviconWidget: LinkWidgetData = { type: "link", url, label };
  const canApply = source === "favicon" || draft !== undefined;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onCancel();
        }
      }}
    >
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>{t("home.widgets.link.image.editorTitle")}</DialogTitle>
          <DialogDescription className="truncate">
            {label === "" ? t("home.widgets.link.image.sourceCustom") : label}
          </DialogDescription>
        </DialogHeader>

        <ButtonGroup
          ariaLabel={t("home.widgets.link.image.sourceLabel")}
          onChange={setSource}
          options={[
            {
              value: "favicon",
              label: t("home.widgets.link.image.sourceFavicon"),
              icon: <Globe />,
            },
            {
              value: "custom",
              label: t("home.widgets.link.image.sourceCustom"),
              icon: <ImageIcon />,
            },
          ]}
          value={source}
        />

        {source === "favicon" ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <LinkIcon size={96} widget={faviconWidget} />
            <p className="text-center text-xs text-muted-foreground">
              {faviconUri === ""
                ? t("home.widgets.link.image.noFavicon")
                : t("home.widgets.link.image.faviconHint")}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
            {draft ? (
              <>
                <LinkIcon size={144} widget={previewWidget} />
                <Button
                  onClick={() => void handlePick()}
                  type="button"
                  variant="outline"
                >
                  <Upload />
                  {t("home.widgets.link.image.replace")}
                </Button>
              </>
            ) : (
              <button
                aria-label={t("home.widgets.link.image.pick")}
                className="flex size-36 flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-border bg-muted text-muted-foreground transition hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                onClick={() => void handlePick()}
                type="button"
              >
                <ImagePlus className="size-7" strokeWidth={1.8} />
                <span className="text-xs font-medium">
                  {t("home.widgets.link.image.pick")}
                </span>
              </button>
            )}
          </div>
        )}

        <DialogFooter>
          <Button onClick={onCancel} type="button" variant="outline">
            {t("home.imageCancel")}
          </Button>
          <Button
            disabled={!canApply}
            onClick={() => {
              if (source === "favicon") {
                onApply(undefined);
                return;
              }

              if (draft) {
                onApply(draft);
              }
            }}
            type="button"
          >
            {t("home.imageApply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
