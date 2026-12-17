"use client";

export default function AppBackground() {
  return (
    <div
      aria-hidden="true"
      className="app-background pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="app-background-glow absolute -top-40 left-1/2 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
      <div className="app-background-drift absolute top-1/3 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="app-background-drift-reverse absolute -right-32 bottom-0 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="app-background-grid absolute inset-0 opacity-60" />
    </div>
  );
}
