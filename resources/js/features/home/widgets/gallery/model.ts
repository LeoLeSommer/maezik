import { GALLERY_MAX_IMAGES } from "@/features/home/widgets/gallery/carousel";
import type { GalleryWidgetData } from "@/features/home/widgets/gallery/types";
import type { WidgetModel } from "@/features/home/widgets/definition";

const GALLERY_CARD_SIZES = ["2x2", "4x2", "4x4"] as const;

export const galleryModel: WidgetModel<GalleryWidgetData> = {
  type: "gallery",
  sizes: GALLERY_CARD_SIZES,
  defaultSize: "2x2",
  toolbarWidth: 252,
  add: {
    labelKey: "home.widgets.gallery.addLabel",
    hintKey: "home.widgets.gallery.addHint",
  },
  createData: () => ({ type: "gallery", images: [] }),
  equals: (first, second) =>
    first.images.length === second.images.length &&
    first.images.every((image, index) => image === second.images[index]),
  normalize: (widget) => {
    const images = widget.images
      .map((image) => image.trim())
      .filter((image) => image !== "");

    if (
      images.length === widget.images.length &&
      images.every((image, index) => image === widget.images[index])
    ) {
      return widget;
    }

    return { ...widget, images };
  },
  validate: (value): value is GalleryWidgetData =>
    value.type === "gallery" &&
    Array.isArray(value.images) &&
    value.images.length <= GALLERY_MAX_IMAGES &&
    value.images.every(
      (image) => typeof image === "string" && image.trim() !== "",
    ),
  isFullBleed: () => true,
};
