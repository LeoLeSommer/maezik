import { Disc3 } from "lucide-react";

import BandcampToolbarActions from "@/features/home/widgets/bandcamp/BandcampToolbarActions";
import BandcampUrlEditor from "@/features/home/widgets/bandcamp/BandcampUrlEditor";
import BandcampWidget from "@/features/home/widgets/bandcamp/BandcampWidget";
import { bandcampModel } from "@/features/home/widgets/bandcamp/model";
import type { BandcampWidgetData } from "@/features/home/widgets/bandcamp/types";
import type { WidgetDefinition } from "@/features/home/widgets/definition";

export const bandcampDefinition = {
  ...bandcampModel,
  Icon: Disc3,
  Body: BandcampWidget,
  ToolbarActions: BandcampToolbarActions,
  UrlEditor: BandcampUrlEditor,
  getInstanceKey: (widget) => `${widget.itemType}-${widget.itemId}`,
} satisfies WidgetDefinition<BandcampWidgetData>;
