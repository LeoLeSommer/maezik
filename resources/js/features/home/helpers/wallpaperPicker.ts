import { pickFile } from "@/lib/dom/pickFile";
import { saveMedia } from "@/lib/storage/mediaStore";

export type PickedWallpaper = {
  uri: string;
};

export async function pickWallpaperAsync(): Promise<PickedWallpaper | null> {
  const file = await pickFile("image/*");

  if (!file) {
    return null;
  }

  const uri = await saveMedia(file);

  return uri === "" ? null : { uri };
}
