import { Link2 } from "lucide-react";

import type { WidgetDefinition } from "@/features/home/widgets/definition";
import LinkImageOverlay from "@/features/home/widgets/link/LinkImageOverlay";
import LinkToolbarActions from "@/features/home/widgets/link/LinkToolbarActions";
import LinkUrlEditor from "@/features/home/widgets/link/LinkUrlEditor";
import LinkWidget from "@/features/home/widgets/link/LinkWidget";
import { linkModel } from "@/features/home/widgets/link/model";
import type { LinkWidgetData } from "@/features/home/widgets/link/types";

export const linkDefinition = {
  ...linkModel,
  Icon: Link2,
  Body: LinkWidget,
  ToolbarActions: LinkToolbarActions,
  UrlEditor: LinkUrlEditor,
  Overlay: LinkImageOverlay,
} satisfies WidgetDefinition<LinkWidgetData>;
