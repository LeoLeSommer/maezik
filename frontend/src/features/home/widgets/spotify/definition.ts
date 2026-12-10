import { ListMusic } from "lucide-react";

import type { WidgetDefinition } from "@/features/home/widgets/definition";
import { spotifyModel } from "@/features/home/widgets/spotify/model";
import SpotifyToolbarActions from "@/features/home/widgets/spotify/SpotifyToolbarActions";
import SpotifyUrlEditor from "@/features/home/widgets/spotify/SpotifyUrlEditor";
import SpotifyWidget from "@/features/home/widgets/spotify/SpotifyWidget";
import type { SpotifyWidgetData } from "@/features/home/widgets/spotify/types";

export const spotifyDefinition = {
  ...spotifyModel,
  Icon: ListMusic,
  Body: SpotifyWidget,
  ToolbarActions: SpotifyToolbarActions,
  UrlEditor: SpotifyUrlEditor,
} satisfies WidgetDefinition<SpotifyWidgetData>;
