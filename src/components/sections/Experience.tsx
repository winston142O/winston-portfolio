import { getLocale, getTranslations } from "next-intl/server";
import { careerNodes } from "@/content/career";
import type { Locale } from "@/content/types";
import { ExperienceScroll, type ExperienceEntry } from "./ExperienceScroll";

export async function Experience() {
  const t = await getTranslations("Experience");
  const locale = (await getLocale()) as Locale;

  const fmt = (iso: string) =>
    new Date(`${iso}-01T00:00:00`).toLocaleDateString(locale, {
      month: "short",
      year: "numeric",
    });

  const entries: ExperienceEntry[] = careerNodes.map((node) => ({
    id: node.id,
    company: node.company,
    short: node.sceneLabel ?? node.company,
    year: node.start.slice(0, 4),
    kind: t(`kind_${node.kind}`),
    role: node.role[locale],
    period: `${fmt(node.start)} — ${node.end ? fmt(node.end) : t("present")}`,
    mode: node.mode[locale],
    summary: node.summary[locale],
    highlights: node.highlights.map((h) => h[locale]),
    metrics: (node.metrics ?? []).map((m) => ({
      value: m.value,
      label: m.label[locale],
    })),
    tech: node.tech,
  }));

  return (
    <section id="experience" className="border-t-2 border-ink pt-24 sm:pt-32">
      <div className="px-5 sm:px-8">
        <h2 className="display reg text-[min(13vw,9rem)]">{t("heading")}</h2>
        <p className="tagline mt-5 max-w-xl text-xl">{t("subtitle")}</p>
      </div>
      <ExperienceScroll entries={entries} stackLabel={t("stack")} />
    </section>
  );
}
