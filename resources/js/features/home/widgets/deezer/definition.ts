import { AudioLines } from "lucide-react";

import DeezerToolbarActions from "@/features/home/widgets/deezer/DeezerToolbarActions";
import DeezerUrlEditor from "@/features/home/widgets/deezer/DeezerUrlEditor";
import DeezerWidget from "@/features/home/widgets/deezer/DeezerWidget";
import type { WidgetDefinition } from "@/features/home/widgets/definition";
import { deezerModel } from "@/features/home/widgets/deezer/model";
import type { DeezerWidgetData } from "@/features/home/widgets/deezer/types";

export const deezerDefinition = {
  ...deezerModel,
  Icon: AudioLines,
  Body: DeezerWidget,
  ToolbarActions: DeezerToolbarActions,
  UrlEditor: DeezerUrlEditor,
} satisfies WidgetDefinition<DeezerWidgetData>;
