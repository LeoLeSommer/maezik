// `offsetX` and `offsetY` are fractions of the icon tile size.
export type LinkWidgetImage = {
  uri: string;
  scale: number;
  offsetX: number;
  offsetY: number;
};

export type LinkWidgetData = {
  type: "link";
  url: string;
  label: string;
  image?: LinkWidgetImage;
};
