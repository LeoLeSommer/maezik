export const GALLERY_MAX_IMAGES = 24;
export const GALLERY_FREE_IMAGES = 8;

export function normalizeGalleryIndex(index: number, count: number): number {
  if (count <= 0) {
    return 0;
  }

  return ((index % count) + count) % count;
}

export function stepGalleryIndex(
  index: number,
  count: number,
  step: number,
): number {
  return normalizeGalleryIndex(index + step, count);
}

export function moveGalleryImage(
  images: string[],
  from: number,
  to: number,
): string[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= images.length ||
    to >= images.length
  ) {
    return images;
  }

  const next = [...images];
  const [moved] = next.splice(from, 1);

  if (moved === undefined) {
    return images;
  }

  next.splice(to, 0, moved);

  return next;
}

export function appendGalleryImages(
  images: string[],
  additions: string[],
  max = GALLERY_MAX_IMAGES,
): string[] {
  const budget = Math.max(0, max - images.length);

  if (budget === 0 || additions.length === 0) {
    return images;
  }

  return [...images, ...additions.slice(0, budget)];
}
