import { getLocale, getTranslations } from "next-intl/server";
import {
  education,
  certifications,
  certificatesFolderUrl,
} from "@/content/education";
import type { Locale } from "@/content/types";

function formatDate(iso: string, locale: Locale) {
  return new Date(`${iso}-01T00:00:00`).toLocaleDateString(locale, {
    month: "short",
    year: "numeric",
  });
}

export async function Education() {
  const t = await getTranslations("Education");
  const locale = (await getLocale()) as Locale;

  return (
    <section
      id="education"
      className="border-t-2 border-ink px-5 py-24 sm:px-8 sm:py-32"
    >
      <h2 className="display reg text-[min(13vw,9rem)]">{t("heading")}</h2>
      <p className="tagline mt-5 max-w-xl text-xl">{t("subtitle")}</p>

      <div className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
        {education.map((entry) => (
          <article key={entry.id} className="border-t-2 border-ink pt-4">
            <p className="font-mono text-sm">
              {formatDate(entry.start, locale)} — {formatDate(entry.end, locale)}
            </p>
            <h3 className="display mt-3 text-4xl sm:text-5xl">{entry.school}</h3>
            <p className="tagline mt-4 text-xl text-signal">
              {entry.degree[locale]}
            </p>
            <p className="mt-1 text-sm font-medium">{entry.location[locale]}</p>
          </article>
        ))}
      </div>

      <div className="mt-20 flex flex-wrap items-end justify-between gap-4">
        <h3 className="display text-4xl">{t("certifications")}</h3>
        <a
          href={certificatesFolderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="offset border-2 border-ink px-5 py-2.5 text-sm font-bold"
        >
          {t("view_all")} →
        </a>
      </div>
      <ul className="mt-6 border-b-2 border-ink">
        {certifications
          .filter((cert) => cert.featured)
          .map((cert) => (
            <li
              key={cert.name}
              className="grid items-baseline gap-x-6 gap-y-1 border-t-2 border-ink py-4 sm:grid-cols-[1fr_auto] lg:grid-cols-[5fr_4fr_6rem_10rem]"
            >
              <span className="tagline text-xl">{cert.name}</span>
              <span className="billing sm:text-right lg:text-left">
                {cert.issuer}
              </span>
              <span className="font-mono text-sm">
                {cert.date ? formatDate(cert.date, locale) : ""}
              </span>
              {cert.proof ? (
                <a
                  href={cert.proof}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-signal decoration-2 underline-offset-4 hover:underline sm:text-right"
                >
                  {t("view_credential")} →
                </a>
              ) : (
                <span />
              )}
            </li>
          ))}
      </ul>
    </section>
  );
}
