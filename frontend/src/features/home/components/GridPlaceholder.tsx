import type { Rect } from "@/features/home/helpers/gridLayout";

export type GridPlaceholderProps = {
  rect: Rect;
};

export default function GridPlaceholder({ rect }: GridPlaceholderProps) {
  return (
    <div
      aria-hidden
      className="theme-placeholder pointer-events-none absolute left-0 top-0 rounded-3xl border-2 border-dashed border-primary/50 bg-primary/10 transition-[width,height,transform] duration-200 ease-out"
      style={{
        width: rect.width,
        height: rect.height,
        transform: `translate(${rect.x}px, ${rect.y}px)`,
      }}
    />
  );
}
