"use client";

import { cn } from "cn";
import type { CSSProperties, ReactNode } from "react";

import { splitTitleForWriting } from "@/features/auth/helpers/titleWrite";

export type AuthShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
  animate?: boolean;
};

export default function AuthShell({
  title,
  description,
  children,
  animate = true,
}: AuthShellProps) {
  const writing = animate ? splitTitleForWriting(title) : null;
  const style = writing
    ? ({ "--auth-title-end": `${writing.endMs}ms` } as CSSProperties)
    : undefined;

  return (
    <main
      className="relative z-10 flex min-h-dvh items-center justify-center bg-background px-5 py-16 text-foreground"
      style={style}
    >
      <div className="flex w-full max-w-lg flex-col items-center gap-10">
        <header className="flex max-w-md flex-col items-center gap-3 text-center">
          <h1
            className={cn(
              "font-script text-balance text-[clamp(2.5rem,8vw,3.75rem)] leading-[1.06]",
              animate && "auth-title-writing",
            )}
          >
            {writing ? (
              <>
                <span className="sr-only">{title}</span>
                <span aria-hidden="true">
                  {writing.words
                    .map((word, wordIndex) => (
                      <span
                        key={wordIndex}
                        className="inline-block whitespace-nowrap"
                      >
                        {word.chars.map((char, charIndex) => (
                          <span
                            key={charIndex}
                            className="auth-title-char"
                            style={
                              {
                                "--auth-char-delay": char.delayMs,
                                "--auth-ink": char.ink,
                              } as CSSProperties
                            }
                          >
                            {char.char}
                          </span>
                        ))}
                      </span>
                    ))
                    .flatMap((node, wordIndex, nodes) =>
                      wordIndex < nodes.length - 1 ? [node, " "] : [node],
                    )}
                </span>
              </>
            ) : (
              title
            )}
          </h1>
          {description ? (
            <p
              className={cn(
                "max-w-sm text-pretty text-[15px] leading-relaxed text-muted-foreground",
                animate && "auth-reveal auth-reveal-description",
              )}
            >
              {description}
            </p>
          ) : null}
        </header>
        <div className="flex w-full max-w-sm flex-col">{children}</div>
      </div>
    </main>
  );
}
