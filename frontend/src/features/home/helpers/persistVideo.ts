import { Directory, File, Paths } from "expo-file-system";

const VIDEOS_DIRECTORY = "videos";
const UNSAFE_FILE_NAME = /[^A-Za-z0-9._-]+/g;
const LEADING_DASHES = /^-+/;

export async function persistVideo(
  uri: string,
  fileName: string,
): Promise<string> {
  try {
    const directory = new Directory(Paths.document, VIDEOS_DIRECTORY);

    directory.create({ idempotent: true, intermediates: true });

    const safeName =
      fileName.replace(UNSAFE_FILE_NAME, "-").replace(LEADING_DASHES, "") ||
      "video.mp4";
    const destination = new File(directory, `${Date.now()}-${safeName}`);

    await new File(uri).copy(destination);

    return destination.uri;
  } catch {
    return uri;
  }
}
