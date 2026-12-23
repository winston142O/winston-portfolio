"use client";

import { useEffect, useRef, useState } from "react";

export interface StackItem {
  name: string;
  uses: { where: string; what: string; year?: string; href: string }[];
}

const ROWS = 3;

/**
 * The stack set as poster type: three edge-to-edge lines that slide against
 * each other as the page scrolls. Every name is a button; pick one and the
 * lines hold still while the bar underneath shows where it was used.
 */
export function StackIndex({
  items,
  hint,
  usedLabel,
}: {
  items: StackItem[];
  hint: string;
  usedLabel: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const held = useRef(false);

  useEffect(() => {
    held.current = picked !== null;
  }, [picked]);

  useEffect(() => {
    const root = rowsRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const tracks = Array.from(root.querySelectorAll<HTMLElement>("[data-track]"));
    const offsets = tracks.map(() => 0);
    let raf = 0;
    let visible = false;
    let lastY = window.scrollY;
    let last = performance.now();

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(50, now - last);
      last = now;
      const y = window.scrollY;
      const scrolled = y - lastY;
      lastY = y;
      tracks.forEach((track, i) => {
        const dir = i % 2 ? 1 : -1;
        // Scrolling drives the lines; a slow drift keeps them alive at rest
        const drift = held.current ? 0 : dt * 0.02 * (1 + i * 0.35);
        const half = track.scrollWidth / 2;
        offsets[i] = (offsets[i] + dir * (drift + scrolled * 0.9)) % half;
        if (offsets[i] > 0) offsets[i] -= half;
        track.style.transform = `translate3d(${offsets[i]}px, 0, 0)`;
      });
      if (visible) raf = requestAnimationFrame(frame);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        lastY = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    });
    observer.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const rows = Array.from({ length: ROWS }, (_, r) =>
    items.filter((_, i) => i % ROWS === r),
  );
  const current = items.find((item) => item.name === picked);

  return (
    <>
      <div
        ref={rowsRef}
        className="mt-10 overflow-hidden border-y-2 border-ink py-3 motion-reduce:overflow-x-auto"
      >
        {rows.map((row, r) => (
          <div
            key={r}
            data-track
            className="flex w-max whitespace-nowrap will-change-transform"
          >
            {/* Two copies so the line can loop without a seam */}
            {[0, 1].map((copy) => (
              <div
                key={copy}
                aria-hidden={copy === 1}
                className={`flex ${copy === 1 ? "motion-reduce:hidden" : ""}`}
              >
                {row.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    tabIndex={copy === 1 ? -1 : undefined}
                    aria-pressed={picked === item.name}
                    onClick={() =>
                      setPicked(picked === item.name ? null : item.name)
                    }
                    className={`display flex items-center text-[min(15vw,8.5rem)] leading-[1.02] transition-colors duration-200 hover:text-signal ${
                      picked === item.name
                        ? "text-signal"
                        : picked
                          ? "text-ink/20"
                          : ""
                    }`}
                  >
                    {item.name}
                    <i className="mx-[0.22em] inline-block size-[0.2em] bg-tan" />
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div
        aria-live="polite"
        className="mx-5 mt-6 min-h-40 bg-ink p-5 text-paper sm:mx-8 sm:p-6"
      >
        {current ? (
          <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[5fr_7fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-paper/60">
                {usedLabel}
              </p>
              <p className="display mt-2 text-5xl text-signal sm:text-6xl">
                {current.name}
              </p>
            </div>
            <ul>
              {current.uses.map((use) => (
                <li key={use.where + use.what} className="border-b border-paper/25 last:border-0">
                  <a
                    href={use.href}
                    className="group flex items-baseline gap-4 py-2.5"
                  >
                    <span className="tagline text-xl decoration-2 underline-offset-4 group-hover:underline">
                      {use.where}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-paper/70">
                      {use.what}
                    </span>
                    {use.year && (
                      <span className="display text-xl text-peach">{use.year}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="tagline text-2xl text-paper/80">{hint}</p>
        )}
      </div>
    </>
  );
}
