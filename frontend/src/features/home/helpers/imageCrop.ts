export type CoverSize = {
  width: number;
  height: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function getCoverSize(
  aspectRatio: number,
  frameWidth: number,
  frameHeight: number,
): CoverSize {
  const width = Math.max(0, frameWidth);
  const height = Math.max(0, frameHeight);
  const aspect = aspectRatio > 0 ? aspectRatio : 1;

  if (width === 0 || height === 0) {
    return { width, height };
  }

  return aspect >= width / height
    ? { width: height * aspect, height }
    : { width, height: width / aspect };
}

export function getPanLimit(
  displaySize: number,
  frameSize: number,
  scale: number,
): number {
  return Math.max(0, (displaySize * Math.max(1, scale) - frameSize) / 2);
}
