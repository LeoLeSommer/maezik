"use client";

import { cn } from "cn";

export type ButtonGroupOption<TValue extends string> = {
  value: TValue;
  label: string;
  icon?: React.ReactNode;
};

export type ButtonGroupProps<TValue extends string> = {
  ariaLabel: string;
  className?: string;
  onChange: (value: TValue) => void;
  options: readonly ButtonGroupOption<TValue>[];
  value: TValue;
};

export default function ButtonGroup<TValue extends string>({
  ariaLabel,
  className,
  onChange,
  options,
  value,
}: ButtonGroupProps<TValue>) {
  const optionCount = Math.max(1, options.length);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  return (
    <div
      aria-label={ariaLabel}
      className={cn(
        "relative grid gap-0 rounded-xl bg-secondary p-1",
        className,
      )}
      data-slot="button-group"
      role="group"
      style={{
        gridTemplateColumns: `repeat(${optionCount}, minmax(0, 1fr))`,
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-1 left-1 rounded-lg bg-primary shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: `calc((100% - 8px) / ${optionCount})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />

      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            aria-pressed={selected}
            className={cn(
              "relative z-10 flex h-9 items-center justify-center gap-2 rounded-lg px-2.5 text-sm font-semibold whitespace-nowrap outline-none transition-colors duration-200 [&_svg]:size-4 [&_svg]:shrink-0 focus-visible:ring-2 focus-visible:ring-ring/60",
              selected
                ? "text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={option.value}
            onClick={() => onChange(option.value)}
            type="button"
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
