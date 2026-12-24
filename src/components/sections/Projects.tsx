import { getLocale, getTranslations } from "next-intl/server";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import type { Locale } from "@/content/types";
import { ProjectFiles } from "./ProjectFiles";

export async function Projects() {
  const t = await getTranslations("Projects");
  const locale = (await getLocale()) as Locale;
  const github = profile.socials.find((s) => s.label === "GitHub")?.url;

  return (
    <section
      id="projects"
      className="border-t-2 border-ink px-5 py-24 sm:px-8 sm:py-32"
    >
      <h2 className="display reg text-[min(13vw,9rem)]">{t("heading")}</h2>
      <p className="tagline mt-5 max-w-xl text-xl">{t("subtitle")}</p>

      <ProjectFiles
        projects={projects
          .filter((project) => project.featured)
          .map((project) => ({
            id: project.id,
            name: project.name,
            kind: t(`kind_${project.kind}`),
            archived: project.kind === "archive",
            description: project.description[locale],
            tech: project.tech,
            repo: project.repo,
          }))}
        labels={{
          open: t("open"),
          close: t("close"),
          next: t("next"),
          prev: t("prev"),
          repo: t("view_repo"),
          builtWith: t("built_with"),
        }}
      />

      {github && (
        <a
          href={github}
          target="_blank"
          rel="noopener noreferrer"
          className="tagline mt-10 inline-block text-2xl decoration-[3px] underline-offset-4 hover:underline"
        >
          {t("more")} →
        </a>
      )}
    </section>
  );
}
