export default function PastelBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute -left-24 -top-20 h-[280px] w-[280px] rounded-full bg-surface opacity-70" />
      <div className="absolute -bottom-28 -right-24 h-[280px] w-[280px] rounded-full bg-secondary opacity-70" />
      <div className="absolute -right-16 top-[44%] h-40 w-40 rounded-full bg-muted opacity-60" />
    </div>
  );
}
