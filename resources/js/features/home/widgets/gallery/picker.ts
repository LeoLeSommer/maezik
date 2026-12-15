import { pickFiles } from "@/lib/dom/pickFile";
import { saveMedia } from "@/lib/storage/mediaStore";

export async function pickGalleryImagesAsync(): Promise<string[]> {
  const files = await pickFiles("image/*");

  if (files.length === 0) {
    return [];
  }

  const uris = await Promise.all(files.map((file) => saveMedia(file)));

  return uris.filter((uri) => uri !== "");
}
