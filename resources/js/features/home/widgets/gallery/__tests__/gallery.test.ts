import {
  appendGalleryImages,
  GALLERY_MAX_IMAGES,
  moveGalleryImage,
  normalizeGalleryIndex,
  stepGalleryIndex,
} from "@/features/home/widgets/gallery/carousel";
import { galleryModel } from "@/features/home/widgets/gallery/model";

describe("galleryModel", () => {
  it("creates an empty gallery", () => {
    expect(galleryModel.createData()).toEqual({ type: "gallery", images: [] });
  });

  it("only allows the supported sizes and defaults to 2x2", () => {
    expect(galleryModel.sizes).toEqual(["2x2", "4x2", "4x4"]);
    expect(galleryModel.defaultSize).toBe("2x2");
  });

  it("is always full bleed", () => {
    expect(
      galleryModel.isFullBleed({ type: "gallery", images: [] }, "2x2"),
    ).toBe(true);
    expect(
      galleryModel.isFullBleed(
        { type: "gallery", images: ["media:photos/one.jpg"] },
        "4x4",
      ),
    ).toBe(true);
  });

  it("validates the image list", () => {
    expect(
      galleryModel.validate({
        type: "gallery",
        images: ["media:photos/one.jpg", "https://example.com/two.png"],
      }),
    ).toBe(true);
    expect(galleryModel.validate({ type: "gallery", images: [] })).toBe(true);
    expect(galleryModel.validate({ type: "gallery", images: "nope" })).toBe(
      false,
    );
    expect(galleryModel.validate({ type: "gallery", images: [42] })).toBe(
      false,
    );
    expect(galleryModel.validate({ type: "gallery", images: ["  "] })).toBe(
      false,
    );
    expect(
      galleryModel.validate({
        type: "gallery",
        images: Array.from(
          { length: GALLERY_MAX_IMAGES + 1 },
          (_, index) => `media:photos/${index}.jpg`,
        ),
      }),
    ).toBe(false);
  });

  it("compares the image list in order", () => {
    const first = {
      type: "gallery" as const,
      images: ["media:photos/one.jpg", "media:photos/two.jpg"],
    };

    expect(
      galleryModel.equals(first, { ...first, images: [...first.images] }),
    ).toBe(true);
    expect(
      galleryModel.equals(first, {
        ...first,
        images: [...first.images].reverse(),
      }),
    ).toBe(false);
    expect(
      galleryModel.equals(first, { ...first, images: [first.images[0] ?? ""] }),
    ).toBe(false);
  });

  it("normalizes each image uri", () => {
    const widget = {
      type: "gallery" as const,
      images: [" media:photos/one.jpg ", "", "https://example.com/two.png "],
    };

    expect(galleryModel.normalize(widget)).toEqual({
      type: "gallery",
      images: ["media:photos/one.jpg", "https://example.com/two.png"],
    });

    const clean = {
      type: "gallery" as const,
      images: ["media:photos/one.jpg"],
    };

    expect(galleryModel.normalize(clean)).toBe(clean);
  });
});

describe("gallery carousel helpers", () => {
  it("wraps indexes across the image count", () => {
    expect(normalizeGalleryIndex(0, 3)).toBe(0);
    expect(normalizeGalleryIndex(-1, 3)).toBe(2);
    expect(normalizeGalleryIndex(3, 3)).toBe(0);
    expect(normalizeGalleryIndex(2, 0)).toBe(0);
  });

  it("steps forward and backward cyclically", () => {
    expect(stepGalleryIndex(0, 3, 1)).toBe(1);
    expect(stepGalleryIndex(2, 3, 1)).toBe(0);
    expect(stepGalleryIndex(0, 3, -1)).toBe(2);
  });

  it("moves an image without mutating the previous list", () => {
    const images = ["a", "b", "c"];

    expect(moveGalleryImage(images, 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveGalleryImage(images, 2, 1)).toEqual(["a", "c", "b"]);
    expect(images).toEqual(["a", "b", "c"]);
    expect(moveGalleryImage(images, 0, 0)).toBe(images);
    expect(moveGalleryImage(images, 0, 5)).toBe(images);
  });

  it("appends images up to the limit", () => {
    expect(appendGalleryImages(["a"], ["b", "c"])).toEqual(["a", "b", "c"]);
    expect(appendGalleryImages(["a"], [])).toEqual(["a"]);
    expect(appendGalleryImages(["a", "b"], ["c", "d"], 3)).toEqual([
      "a",
      "b",
      "c",
    ]);
    const full = Array.from({ length: 2 }, (_, index) => `${index}`);
    expect(appendGalleryImages(full, ["c"], 2)).toBe(full);
  });
});
