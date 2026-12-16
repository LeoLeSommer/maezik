import { Music2 } from "lucide-react";

import AppleMusicToolbarActions from "@/features/home/widgets/apple-music/AppleMusicToolbarActions";
import AppleMusicUrlEditor from "@/features/home/widgets/apple-music/AppleMusicUrlEditor";
import AppleMusicWidget from "@/features/home/widgets/apple-music/AppleMusicWidget";
import { appleMusicModel } from "@/features/home/widgets/apple-music/model";
import type { AppleMusicWidgetData } from "@/features/home/widgets/apple-music/types";
import type { WidgetDefinition } from "@/features/home/widgets/definition";

export const appleMusicDefinition = {
  ...appleMusicModel,
  Icon: Music2,
  Body: AppleMusicWidget,
  ToolbarActions: AppleMusicToolbarActions,
  UrlEditor: AppleMusicUrlEditor,
} satisfies WidgetDefinition<AppleMusicWidgetData>;
