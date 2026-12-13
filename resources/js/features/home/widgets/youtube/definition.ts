import { SquarePlay } from "lucide-react";

import type { WidgetDefinition } from "@/features/home/widgets/definition";
import { youtubeModel } from "@/features/home/widgets/youtube/model";
import type { YoutubeWidgetData } from "@/features/home/widgets/youtube/types";
import YoutubeToolbarActions from "@/features/home/widgets/youtube/YoutubeToolbarActions";
import YoutubeUrlEditor from "@/features/home/widgets/youtube/YoutubeUrlEditor";
import YoutubeWidget from "@/features/home/widgets/youtube/YoutubeWidget";

export const youtubeDefinition = {
  ...youtubeModel,
  Icon: SquarePlay,
  Body: YoutubeWidget,
  ToolbarActions: YoutubeToolbarActions,
  UrlEditor: YoutubeUrlEditor,
} satisfies WidgetDefinition<YoutubeWidgetData>;
