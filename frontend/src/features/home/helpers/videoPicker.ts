import * as ImagePicker from "expo-image-picker";

import { persistVideo } from "@/features/home/helpers/persistVideo";

export type PickedVideo = {
  uri: string;
};

export async function pickVideoAsync(): Promise<PickedVideo | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["videos"],
    quality: 1,
  });

  if (result.canceled) {
    return null;
  }

  const [asset] = result.assets;

  if (!asset) {
    return null;
  }

  const uri = await persistVideo(asset.uri, asset.fileName ?? "video.mp4");

  return { uri };
}
