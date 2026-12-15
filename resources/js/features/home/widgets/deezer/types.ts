export type DeezerItemType = "album" | "artist" | "playlist" | "track";

export type DeezerItem = {
  type: DeezerItemType;
  id: string;
};

export type DeezerWidgetData = {
  type: "deezer";
  url: string;
};
