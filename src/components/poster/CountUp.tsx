"use client";

import { useEffect, useRef, useState } from "react";

/** Runs a figure like "44.4%" up from zero when it scrolls into view. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^(\D*)([\d.]+)(.*)$/);
    if (!el || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const [, prefix, digits, suffix] = match;
    const target = Number(digits);
    const decimals = digits.split(".")[1]?.length ?? 0;
    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1100);
          const eased = 1 - Math.pow(1 - p, 3);
          setText(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -25% 0px" },
    );
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {text}
    </span>
  );
}
