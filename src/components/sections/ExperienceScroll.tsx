"use client";

import { useEffect, useRef, useState } from "react";
import { CountUp } from "../poster/CountUp";

export interface ExperienceEntry {
  id: string;
  company: string;
  short: string;
  year: string;
  kind: string;
  role: string;
  period: string;
  mode: string;
  summary: string;
  highlights: string[];
  metrics: { value: string; label: string }[];
  tech: string[];
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * The year stays pinned while the jobs scroll past it. Its digits roll to the
 * job in view, and the colour plates smear apart with scroll speed.
 */
export function ExperienceScroll({
  entries,
  stackLabel,
}: {
  entries: ExperienceEntry[];
  stackLabel: string;
}) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const yearRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? []);
    const observer = new IntersectionObserver(
      (hits) => {
        for (const hit of hits) {
          if (hit.isIntersecting) setActive(items.indexOf(hit.target));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const year = yearRef.current;
    if (!year || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let raf = 0;
    let lastY = window.scrollY;
    let speed = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      speed = speed * 0.82 + Math.abs(y - lastY) * 0.18;
      lastY = y;
      year.style.setProperty("--rx", `${Math.min(0.3, 0.045 + speed * 0.006)}em`);
      if (speed > 0.05) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const current = entries[active];

  return (
    <div className="mt-10 px-5 sm:px-8 lg:grid lg:grid-cols-[5fr_7fr] lg:gap-x-16">
      <div className="sticky top-14 z-20 -mx-5 flex items-end gap-4 self-start border-b-2 border-ink bg-paper px-5 py-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:h-[calc(100svh-3.5rem)] lg:flex-col lg:items-start lg:justify-center lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0">
        <p
          ref={yearRef}
          aria-hidden
          className="display text-[5.5rem] [--rx:0.045em] [text-shadow:var(--rx)_0_0_var(--color-signal),calc(var(--rx)*2)_0_0_var(--color-peach),calc(var(--rx)*-1)_0_0_var(--color-tan)] lg:text-[min(21vw,20rem)]"
        >
          <span className="-mr-[0.04em]">’</span>
          {current.year
            .slice(2)
            .split("")
            .map((digit, i) => (
              <span key={i} className="digit">
                <span style={{ transform: `translateY(-${digit}em)` }}>
                  {DIGITS.map((n) => (
                    <i key={n}>{n}</i>
                  ))}
                </span>
              </span>
            ))}
        </p>
        <div className="min-w-0 pb-2 lg:pb-0">
          <p className="tagline truncate text-xl lg:text-3xl">{current.short}</p>
          <p className="font-mono text-xs lg:mt-1 lg:text-sm">{current.period}</p>
        </div>
        <ol className="hidden flex-wrap gap-x-5 gap-y-1 lg:flex">
          {entries.map((entry, i) => (
            <li key={entry.id}>
              <a
                href={`#job-${entry.id}`}
                aria-current={i === active}
                className={`text-sm font-bold decoration-2 underline-offset-4 hover:underline ${
                  i === active ? "text-signal" : ""
                }`}
              >
                {entry.short}
              </a>
            </li>
          ))}
        </ol>
      </div>

      <ol ref={listRef}>
        {entries.map((entry, i) => (
          <li
            key={entry.id}
            id={`job-${entry.id}`}
            className={`flex scroll-mt-48 flex-col justify-center border-b-2 border-ink py-14 transition-opacity duration-500 last:border-0 lg:min-h-[78svh] lg:scroll-mt-24 ${
              i === active ? "" : "opacity-30"
            }`}
          >
            <p className="font-mono text-xs uppercase tracking-widest">
              {entry.kind} · {entry.period} · {entry.mode}
            </p>
            <h3 className="display mt-3 text-[clamp(2.6rem,6vw,5rem)]">
              {entry.company}
            </h3>
            <p className="tagline mt-4 text-2xl text-signal">{entry.role}</p>
            <p className="tagline mt-6 max-w-2xl text-xl">{entry.summary}</p>
            {entry.highlights.length > 0 && (
              <ul className="mt-6 max-w-2xl border-b border-ink/30">
                {entry.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="border-t border-ink/30 py-3 leading-snug"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
            {entry.metrics.map((metric) => (
              <p key={metric.value} className="mt-8 flex items-end gap-4">
                <span className="display text-7xl text-signal">
                  <CountUp value={metric.value} />
                </span>
                <span className="max-w-48 pb-1 font-bold leading-tight">
                  {metric.label}
                </span>
              </p>
            ))}
            {entry.tech.length > 0 && (
              <p className="billing mt-6 max-w-2xl">
                {stackLabel}{" "}
                {entry.tech.map((tech, j) => (
                  <span key={tech}>
                    {j > 0 && " · "}
                    <b>{tech}</b>
                  </span>
                ))}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
