import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import type { Locale } from "@/content/types";
import { PosterFigure } from "@/components/poster/PosterFigure";

export async function Hero() {
  const t = await getTranslations("Hero");
  const locale = (await getLocale()) as Locale;

  return (
    <section className="cursor-register relative flex min-h-[clamp(44rem,100svh,66rem)] flex-col overflow-hidden pt-14">
      <div className="relative min-h-[31rem] flex-1 md:min-h-[24rem]">
        <PosterFigure
          src="/images/figure.png"
          labels={{ tilt: t("tilt"), shots: t("shots") }}
        />
        <div className="tagline relative z-10 px-5 pt-8 text-[clamp(1.35rem,2.6vw,2.4rem)] sm:px-8 md:pt-12">
          <p>
            {t("tag1a")}
            <br />
            {t("tag1b")}
            <br />
            {t("tag1c")}
          </p>
          <p className="mt-[1.6em] max-w-[11em] md:mt-[2.6em]">{t("tag2")}</p>
        </div>
      </div>

      <div className="relative z-10 px-5 pb-8 sm:px-8">
        <h1 className="display text-[min(9.4vw,9rem)]">
          {profile.name}
          <br />
          {t("role")}
        </h1>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <p className="billing max-w-3xl">
            <b>{profile.name}</b> · {t("role")} · {t("bill_since")} ·{" "}
            {profile.location[locale]}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#contact"
              className="offset border-2 border-ink bg-ink px-5 py-2.5 text-sm font-bold text-paper"
            >
              {t("cta_contact")}
            </a>
            <a
              href={`/cv/winston-pichardo-cv-${locale}.pdf`}
              className="offset border-2 border-ink bg-paper px-5 py-2.5 text-sm font-bold"
            >
              {t("cta_cv")}
            </a>
            <div className="flex items-stretch border-2 border-ink">
              <span className="flex items-center bg-ink px-2 text-xl font-extrabold text-paper">
                {t("rating")}
              </span>
              <span className="max-w-40 px-2 py-1 text-[0.6rem] font-semibold uppercase leading-tight">
                <b className="block font-extrabold">{t("rating_title")}</b>
                {t("rating_text")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
