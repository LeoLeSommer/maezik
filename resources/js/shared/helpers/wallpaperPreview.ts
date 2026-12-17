export type WallpaperPreview = {
  url: string;
  release: () => void;
};

export function createWallpaperPreview(file: Blob): WallpaperPreview {
  const url = URL.createObjectURL(file);
  let released = false;

  return {
    url,
    release: () => {
      if (released) {
        return;
      }

      released = true;
      URL.revokeObjectURL(url);
    },
  };
}
