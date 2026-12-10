import { Image } from "lucide-react";

import type { WidgetDefinition } from "@/features/home/widgets/definition";
import ImageWidget from "@/features/home/widgets/image/ImageWidget";
import { imageModel } from "@/features/home/widgets/image/model";
import type { ImageWidgetData } from "@/features/home/widgets/image/types";

export const imageDefinition = {
  ...imageModel,
  Icon: Image,
  Body: ImageWidget,
  getInstanceKey: (widget) => widget.uri,
} satisfies WidgetDefinition<ImageWidgetData>;
