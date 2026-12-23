import Image from "next/image";
import { getTranslations } from "next-intl/server";
import portrait from "../../../public/images/winston.jpeg";

export async function About() {
  const t = await getTranslations("About");

  return (
    <section
      id="about"
      className="relative overflow-hidden border-t-2 border-ink px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="torn absolute right-0 top-0 hidden w-72 lg:block xl:w-96">
        <Image
          src={portrait}
          alt="Winston Pichardo"
          width={384}
          height={384}
          className="w-full contrast-150 grayscale"
        />
      </div>

      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-[5fr_6fr]">
        <p className="tagline reg text-[clamp(2rem,4.4vw,3.6rem)]">
          {t("q1")}
          <br />
          <br />
          {t("q2")}
          <br />
          <br />
          <span className="text-signal">{t("q3")}</span>
        </p>
        <div className="max-w-xl lg:pt-64">
          <h2 className="display text-4xl">{t("title")}</h2>
          <p className="mt-6 text-lg font-medium leading-relaxed">{t("p1")}</p>
          <p className="mt-4 leading-relaxed">{t("p2")}</p>
          <p className="mt-4 leading-relaxed">{t("p3")}</p>
        </div>
      </div>
    </section>
  );
}
