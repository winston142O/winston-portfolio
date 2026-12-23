"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { REPRINT_KEY } from "./Loader";
import { useStage } from "./poster/stage";

const SHEET_MS = 480;

/**
 * Language and night-print switches. Both are treated as a reprint: a fresh
 * sheet drops over the page, the change happens behind it, and it pulls away.
 */
export function HeaderControls({
  locales,
  current,
  nightLabel,
}: {
  locales: string[];
  current: string;
  nightLabel: string;
}) {
  const router = useRouter();
  const [sheet, setSheet] = useState<{ label: string; down: boolean } | null>(
    null,
  );
  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // A language switch re-renders <html> and drops the attribute, so put the
  // saved choice back whenever the language changes (the sheet hides the gap)
  useEffect(() => {
    const root = document.documentElement;
    try {
      if (localStorage.getItem("wp-night") === "1") root.dataset.night = "";
    } catch {
      // No storage: keep whatever is on the page
    }
    useStage.setState({ night: "night" in root.dataset });
  }, [current]);

  // A new language has rendered: this page's own loader takes over the reveal
  useEffect(() => {
    const raf = requestAnimationFrame(() => setSheet(null));
    return () => cancelAnimationFrame(raf);
  }, [current]);

  const drop = (label: string, then: () => void, lift: boolean) => {
    if (reduced()) return then();
    setSheet({ label, down: false });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setSheet({ label, down: true })),
    );
    setTimeout(() => {
      then();
      if (!lift) return;
      setTimeout(() => setSheet({ label, down: false }), 120);
      setTimeout(() => setSheet(null), 120 + SHEET_MS);
    }, SHEET_MS);
  };

  const switchLocale = (locale: string) => {
    if (locale === current) return;
    drop(
      locale.toUpperCase(),
      () => {
        if (!reduced()) sessionStorage.setItem(REPRINT_KEY, locale.toUpperCase());
        router.replace("/", { locale, scroll: true });
      },
      false,
    );
  };

  const toggleNight = () => {
    const root = document.documentElement;
    const night = !("night" in root.dataset);
    drop(
      night ? "☾" : "☀",
      () => {
        if (night) root.dataset.night = "";
        else delete root.dataset.night;
        try {
          localStorage.setItem("wp-night", night ? "1" : "0");
        } catch {
          // Private mode: the choice just won't be remembered
        }
        useStage.setState({ night });
      },
      true,
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={toggleNight}
        aria-label={nightLabel}
        title={nightLabel}
        className="grid size-7 place-items-center border-2 border-ink"
      >
        {/* Half the disc inked: reads as day/night in either print */}
        <span className="size-3.5 rounded-full border-2 border-ink bg-[linear-gradient(90deg,var(--color-ink)_50%,transparent_50%)]" />
      </button>
      <div className="flex border-2 border-ink font-mono text-xs">
        {locales.map((locale) => (
          <a
            key={locale}
            href={`/${locale}`}
            hrefLang={locale}
            aria-current={locale === current ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              switchLocale(locale);
            }}
            className={`px-2.5 py-1 uppercase ${
              locale === current ? "bg-ink text-paper" : "hover:bg-peach hover:text-[#0e0d0c]"
            }`}
          >
            {locale}
          </a>
        ))}
      </div>
      {sheet && (
        <div
          aria-hidden
          className={`fixed inset-0 z-[110] grid place-items-center bg-paper transition-transform ease-[cubic-bezier(0.7,0,0.2,1)] ${
            sheet.down ? "" : "-translate-y-full"
          }`}
          style={{ transitionDuration: `${SHEET_MS}ms` }}
        >
          <span className="display text-[min(46vw,60svh)]">{sheet.label}</span>
        </div>
      )}
    </>
  );
}
