"use client";

import { cn } from "cn";
import { Link2, SquarePlay, Type, Video, type LucideIcon } from "lucide-react";

import type { AddWidgetType } from "@/features/home/helpers/addWidget";

const ICONS: Record<AddWidgetType, LucideIcon> = {
  text: Type,
  link: Link2,
  video: Video,
  youtube: SquarePlay,
};

export type WidgetTypeIconProps = {
  type: AddWidgetType;
  className?: string;
  size?: number;
};

export default function WidgetTypeIcon({
  type,
  className,
  size = 20,
}: WidgetTypeIconProps) {
  const Icon = ICONS[type];

  return (
    <Icon
      aria-hidden
      className={cn("shrink-0", className)}
      size={size}
      strokeWidth={1.8}
    />
  );
}
