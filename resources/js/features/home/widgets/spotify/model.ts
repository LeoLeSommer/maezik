import type { WidgetModel } from "@/features/home/widgets/definition";
import type { SpotifyWidgetData } from "@/features/home/widgets/spotify/types";

const SPOTIFY_CARD_SIZES = ["4x2", "4x4"] as const;

export const spotifyModel: WidgetModel<SpotifyWidgetData> = {
  type: "spotify",
  sizes: SPOTIFY_CARD_SIZES,
  defaultSize: "4x4",
  toolbarWidth: 208,
  add: {
    labelKey: "home.widgets.spotify.addLabel",
    hintKey: "home.widgets.spotify.addHint",
  },
  createData: () => ({ type: "spotify", url: "" }),
  equals: (first, second) => first.url === second.url,
  normalize: (widget) => {
    const url = widget.url.trim();

    return url === widget.url ? widget : { ...widget, url };
  },
  validate: (value): value is SpotifyWidgetData =>
    value.type === "spotify" && typeof value.url === "string",
  isFullBleed: () => true,
  autoOpenUrlEditor: (widget) => widget.url === "",
};
