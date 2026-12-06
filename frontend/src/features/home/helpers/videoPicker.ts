import { pickFile } from "@/lib/dom/pickFile";
import { saveMedia } from "@/lib/storage/mediaStore";

export type PickedVideo = {
  uri: string;
};

export async function pickVideoAsync(): Promise<PickedVideo | null> {
  const file = await pickFile("video/*");

  if (!file) {
    return null;
  }

  const uri = await saveMedia(file);

  return uri === "" ? null : { uri };
}
