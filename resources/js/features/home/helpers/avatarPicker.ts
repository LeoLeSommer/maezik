import { pickFile } from "@/lib/dom/pickFile";
import { saveMedia } from "@/lib/storage/mediaStore";

export type PickedAvatar = {
  uri: string;
};

export async function pickAvatarAsync(): Promise<PickedAvatar | null> {
  const file = await pickFile("image/*");

  if (!file) {
    return null;
  }

  const uri = await saveMedia(file);

  return uri === "" ? null : { uri };
}
