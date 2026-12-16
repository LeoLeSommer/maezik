export type AppleMusicItemType = "album" | "artist" | "playlist" | "song";

export type AppleMusicItem = {
  type: AppleMusicItemType;
  id: string;
  country: string;
};

export type AppleMusicCanvas = {
  virtualWidth: number;
  virtualHeight: number;
  scale: number;
};

export type AppleMusicWidgetData = {
  type: "apple_music";
  url: string;
};
