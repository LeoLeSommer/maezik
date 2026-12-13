export type SpotifyItemType =
  | "album"
  | "artist"
  | "episode"
  | "playlist"
  | "show"
  | "track";

export type SpotifyItem = {
  type: SpotifyItemType;
  id: string;
};

export type SpotifyWidgetData = {
  type: "spotify";
  url: string;
};
