"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useStage } from "./poster/stage";

const HARD_TIMEOUT_MS = 5000;
const MIN_SHOW_MS = 1300;
export const REPRINT_KEY = "wp-reprint";

/**
 * Make-ready: the colour plates start far out of register and converge as the
 * page loads. At 100 they lock, and the sheet is pulled off the hero.
 */
export function Loader() {
  const t = useTranslations("Loader");
  const figureReady = useStage((s) => s.figureReady);
  const [fontsReady, setFontsReady] = useState(false);
  const [elapsed, setElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [gone, setGone] = useState(false);
  // Arriving from a language switch: the sheet is already down, so skip the
  // count and just pull it away, showing the language we switched to
  const [reprint] = useState(() => {
    if (typeof window === "undefined") return null;
    const label = sessionStorage.getItem(REPRINT_KEY);
    sessionStorage.removeItem(REPRINT_KEY);
    return label;
  });

  const done =
    timedOut || (figureReady && fontsReady && (elapsed || reprint !== null));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // No show for people who asked for less motion
      useStage.setState({ revealed: true });
      const raf = requestAnimationFrame(() => setGone(true));
      return () => cancelAnimationFrame(raf);
    }
    document.fonts.ready.then(() => setFontsReady(true));
    const min = setTimeout(() => setElapsed(true), MIN_SHOW_MS);
    const hard = setTimeout(() => setTimedOut(true), HARD_TIMEOUT_MS);
    return () => {
      clearTimeout(min);
      clearTimeout(hard);
    };
  }, []);

  // Creep toward 90 while loading; never pretend to finish early
  useEffect(() => {
    if (done) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setProgress(90 * (1 - Math.exp((-2.4 * (now - start)) / 1400)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  useEffect(() => {
    if (!done) return;
    const lock = requestAnimationFrame(() => setProgress(100));
    const reveal = setTimeout(() => useStage.setState({ revealed: true }), 650);
    const remove = setTimeout(() => setGone(true), 1500);
    return () => {
      cancelAnimationFrame(lock);
      clearTimeout(reveal);
      clearTimeout(remove);
    };
  }, [done]);

  if (gone) return null;

  const off = reprint ? 0 : (1 - progress / 100) * 0.42;

  return (
    <div
      id="page-loader"
      role="status"
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-paper p-5 transition-transform delay-[450ms] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] sm:p-8 ${
        done ? "-translate-y-full" : ""
      }`}
    >
      <noscript>
        <style>{`#page-loader{display:none}`}</style>
      </noscript>
      <p className="text-lg font-extrabold tracking-[-0.04em]">
        Winston Pichardo
      </p>
      <p
        aria-hidden
        className="display self-center text-[min(46vw,60svh)] tabular-nums transition-[text-shadow] duration-200"
        suppressHydrationWarning
        style={{
          textShadow: `${off}em 0 0 var(--color-signal), ${off * 2}em 0 0 var(--color-peach), ${-off}em 0 0 var(--color-tan)`,
        }}
      >
        {reprint ?? String(Math.round(progress)).padStart(2, "0")}
      </p>
      <p className="flex items-center justify-between font-mono text-xs uppercase tracking-widest">
        <span>{done ? t("locked") : t("plates")}</span>
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-3 bg-tan" />
          <i className="size-3 bg-peach" />
          <i className="size-3 bg-signal" />
          <i className="size-3 bg-ink" />
        </span>
      </p>
    </div>
  );
}
