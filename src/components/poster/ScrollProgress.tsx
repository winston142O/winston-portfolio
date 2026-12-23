"use client";

import { useEffect, useRef } from "react";

/** A red line that inks over the header rule as the page is read. */
export function ScrollProgress() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      // Inline, not a scale utility: Tailwind's uses the `scale` property,
      // which would multiply with this transform and pin the line at zero
      style={{ transform: "scaleX(0)" }}
      className="absolute inset-x-0 top-full h-[3px] origin-left bg-signal"
    />
  );
}
