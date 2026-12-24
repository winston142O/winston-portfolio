"use client";

import { useEffect, useRef, useState } from "react";

interface ProjectFile {
  id: string;
  name: string;
  kind: string;
  archived: boolean;
  description: string;
  tech: string[];
  repo?: string;
}

/**
 * Project cards that open: picking one pulls its file up over the whole page,
 * the same way the loader's sheet pulls away. A native <dialog> gives focus
 * trapping, Escape and screen-reader behaviour for free.
 */
export function ProjectFiles({
  projects,
  labels,
}: {
  projects: ProjectFile[];
  labels: Record<"open" | "close" | "next" | "prev" | "repo" | "builtWith", string>;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closing = useRef(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (index === null || !dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
  }, [index]);

  useEffect(
    () => () => {
      clearTimeout(closing.current);
      document.documentElement.style.overflow = "";
    },
    [],
  );

  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.dataset.closing !== undefined) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dialog.dataset.closing = "";
    closing.current = window.setTimeout(
      () => {
        delete dialog.dataset.closing;
        dialog.close();
        document.documentElement.style.overflow = "";
        setIndex(null);
      },
      still ? 0 : 450,
    );
  };

  const step = (by: number) =>
    setIndex((i) =>
      i === null ? i : (i + by + projects.length) % projects.length,
    );
  const file = index === null ? null : projects[index];

  return (
    <>
      <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project, i) => (
          <article
            key={project.id}
            className={`offset relative flex flex-col border-2 border-ink bg-card ${
              i === 0 ? "md:col-span-2 xl:col-span-3" : ""
            }`}
          >
            <p
              className={`px-4 py-1.5 text-center text-xs font-extrabold uppercase tracking-[0.2em] ${
                project.archived ? "border-b-2 border-ink" : "bg-ink text-paper"
              }`}
            >
              {project.kind}
            </p>
            <div
              className={`flex flex-1 flex-col p-5 sm:p-6 ${
                i === 0 ? "gap-x-12 lg:grid lg:grid-cols-[5fr_7fr]" : ""
              }`}
            >
              <h3
                className={`display ${
                  i === 0 ? "text-[clamp(2.8rem,7vw,6rem)]" : "text-4xl"
                }`}
              >
                {project.name}
              </h3>
              <div className="flex flex-1 flex-col">
                <p
                  className={`mt-4 flex-1 leading-snug ${
                    i === 0
                      ? "text-lg font-medium lg:mt-1"
                      : "line-clamp-3"
                  }`}
                >
                  {project.description}
                </p>
                {/* The stretched button makes the whole card the target */}
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  className="mt-5 self-start border-t-2 border-ink pt-3 font-bold text-signal after:absolute after:inset-0"
                >
                  {labels.open} ↑
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        aria-label={file?.name}
        className="sheet fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-ink text-paper"
      >
        {file && index !== null && (
          <div className="flex min-h-full flex-col px-5 pb-8 pt-5 sm:px-8">
            <div className="flex items-center justify-between gap-4 border-b-2 border-paper pb-4">
              <p className="font-mono text-xs uppercase tracking-widest">
                {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} · {file.kind}
              </p>
              <button
                type="button"
                onClick={close}
                autoFocus
                className="border-2 border-paper px-4 py-1.5 text-sm font-bold hover:bg-paper hover:text-ink"
              >
                {labels.close} ↓
              </button>
            </div>

            <h3 className="display mt-10 text-[min(15vw,12rem)] text-signal [text-shadow:0.045em_0_0_var(--color-peach),-0.045em_0_0_var(--color-tan)]">
              {file.name}
            </h3>

            <div className="mt-12 grid flex-1 gap-x-16 gap-y-10 lg:grid-cols-[7fr_5fr]">
              <p className="tagline text-[clamp(1.4rem,2.6vw,2.4rem)]">
                {file.description}
              </p>
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-paper/60">
                  {labels.builtWith}
                </p>
                <ul className="mt-3">
                  {file.tech.map((tech) => (
                    <li
                      key={tech}
                      className="display border-b border-paper/25 py-2 text-3xl"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
                {file.repo && (
                  <a
                    href={file.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-block border-2 border-paper bg-paper px-5 py-2.5 font-bold text-ink hover:bg-signal hover:text-paper"
                  >
                    {labels.repo} →
                  </a>
                )}
              </div>
            </div>

            <div className="mt-12 flex justify-between gap-4 border-t-2 border-paper pt-4">
              <button
                type="button"
                onClick={() => step(-1)}
                className="tagline text-xl decoration-2 underline-offset-4 hover:underline"
              >
                ← {labels.prev}
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="tagline text-xl decoration-2 underline-offset-4 hover:underline"
              >
                {labels.next} →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
