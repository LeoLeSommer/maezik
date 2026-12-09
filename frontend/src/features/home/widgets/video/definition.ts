import { Video } from "lucide-react";

import type { WidgetDefinition } from "@/features/home/widgets/definition";
import { videoModel } from "@/features/home/widgets/video/model";
import type { VideoWidgetData } from "@/features/home/widgets/video/types";
import VideoToolbarActions from "@/features/home/widgets/video/VideoToolbarActions";
import VideoWidget from "@/features/home/widgets/video/VideoWidget";

export const videoDefinition = {
  ...videoModel,
  Icon: Video,
  Body: VideoWidget,
  ToolbarActions: VideoToolbarActions,
  getInstanceKey: (widget) => widget.uri,
} satisfies WidgetDefinition<VideoWidgetData>;
