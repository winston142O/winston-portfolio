import { getLocale, getTranslations } from "next-intl/server";
import { careerNodes } from "@/content/career";
import { projects } from "@/content/projects";
import type { Locale } from "@/content/types";
import { StackIndex, type StackItem } from "./StackIndex";

export async function Stack() {
  const t = await getTranslations("Stack");
  const locale = (await getLocale()) as Locale;

  // Every technology, with the places it was actually used
  const uses = new Map<string, StackItem["uses"]>();
  const add = (tech: string, use: StackItem["uses"][number]) =>
    uses.set(tech, [...(uses.get(tech) ?? []), use]);
  for (const node of careerNodes) {
    for (const tech of node.tech) {
      add(tech, {
        where: node.sceneLabel ?? node.company,
        what: node.role[locale],
        year: `’${node.start.slice(2, 4)}`,
        href: `#job-${node.id}`,
      });
    }
  }
  for (const project of projects.filter((p) => p.featured)) {
    for (const tech of project.tech) {
      add(tech, {
        where: project.name,
        what: t(`kind_${project.kind}`),
        href: "#projects",
      });
    }
  }
  const items: StackItem[] = [...uses].map(([name, list]) => ({
    name,
    uses: list,
  }));

  return (
    <section id="stack" className="border-t-2 border-ink py-24 sm:py-32">
      <div className="px-5 sm:px-8">
        <h2 className="display reg text-[min(13vw,9rem)]">{t("heading")}</h2>
        <p className="tagline mt-5 max-w-xl text-xl">{t("subtitle")}</p>
      </div>
      <StackIndex items={items} hint={t("hint")} usedLabel={t("used")} />
    </section>
  );
}
