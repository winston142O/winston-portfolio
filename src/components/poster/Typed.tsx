"use client";

import { useEffect, useRef, useState } from "react";

/** Types its text out the first time it scrolls into view. */
export function Typed({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // null: not armed, show everything (server render, no JS, reduced motion)
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (!timer) setShown(0);
          return;
        }
        if (timer) return;
        let n = 0;
        timer = window.setInterval(() => {
          n += 1;
          setShown(n);
          if (n >= text.length) {
            clearInterval(timer);
            observer.disconnect();
          }
        }, 75);
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(el);
    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, [text]);

  const n = shown ?? text.length;
  return (
    <span ref={ref}>
      {text.slice(0, n)}
      <span className="invisible">{text.slice(n)}</span>
    </span>
  );
}
