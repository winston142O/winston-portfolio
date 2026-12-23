"use client";

import { useEffect } from "react";

/** Marks `.reg` headings as in view so their colour plates snap into register. */
export function Register() {
  useEffect(() => {
    document.documentElement.dataset.reg = "";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    document.querySelectorAll(".reg, article.offset").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return null;
}
