export type BandcampItemType = "album" | "track";

export type BandcampWidgetData = {
  type: "bandcamp";
  url: string;
  itemId: string;
  itemType: BandcampItemType;
};
