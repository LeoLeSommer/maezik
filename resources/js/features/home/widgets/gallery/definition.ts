import { Images } from "lucide-react";

import GalleryOverlay from "@/features/home/widgets/gallery/GalleryOverlay";
import GalleryToolbarActions from "@/features/home/widgets/gallery/GalleryToolbarActions";
import GalleryWidget from "@/features/home/widgets/gallery/GalleryWidget";
import { galleryModel } from "@/features/home/widgets/gallery/model";
import type { GalleryWidgetData } from "@/features/home/widgets/gallery/types";
import type { WidgetDefinition } from "@/features/home/widgets/definition";

export const galleryDefinition = {
  ...galleryModel,
  Icon: Images,
  Body: GalleryWidget,
  ToolbarActions: GalleryToolbarActions,
  Overlay: GalleryOverlay,
} satisfies WidgetDefinition<GalleryWidgetData>;
