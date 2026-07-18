"use client";

import * as React from "react";

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

interface FloralRainProps {
  /** "subtle" for authenticated pages, "normal" for the public/marketing pages */
  density?: "subtle" | "normal";
}

export function FloralRain({ density = "normal" }: FloralRainProps) {
  const count = density === "subtle" ? 9 : 16;

  const petals = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => {
        const r1 = seededRandom(i * 12.9898 + 1);
        const r2 = seededRandom(i * 78.233 + 3);
        const r3 = seededRandom(i * 39.425 + 7);
        return {
          left: r1 * 100,
          duration: 16 + r2 * 14,
          delay: -(r3 * 24),
          size: 12 + r2 * 16,
          gold: i % 3 === 0,
        };
      }),
    [count]
  );

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden motion-reduce:hidden"
    >
      {petals.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 animate-petal-fall"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          <svg
            width={p.size}
            height={p.size}
            viewBox="0 0 24 24"
            fill="none"
            className={p.gold ? "text-gold/60" : "text-primary/35"}
          >
            <path d="M12 2C9 6 6 9 6 13a6 6 0 0 0 12 0c0-4-3-7-6-11Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );
}
