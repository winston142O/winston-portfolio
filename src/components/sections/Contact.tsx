import { getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import { ContactForm } from "./ContactForm";
import { Typed } from "@/components/poster/Typed";

export async function Contact() {
  const t = await getTranslations("Contact");
  // Sized to the wording so the longer Spanish line still fits a phone
  const size = Math.min(13.5, 104 / (t("go").length + t("ahead").length));

  return (
    <section
      id="contact"
      className="border-t-2 border-ink px-5 py-24 sm:px-8 sm:py-32"
    >
      {/* Two words split by a tall black bar, which doubles as a text caret */}
      <p
        className="flex items-stretch gap-[0.14em] font-black uppercase leading-[0.84] tracking-[-0.05em] [word-spacing:0.12em]"
        aria-label={`${t("go")} ${t("ahead")} ${t("make")}`}
        style={{ fontSize: `min(${size}vw, 11rem)` }}
      >
        <span aria-hidden>{t("go")}</span>
        <span aria-hidden className="caret -my-[0.18em] w-[0.16em] shrink-0 bg-ink" />
        <span aria-hidden>
          {t("ahead")}
          <br />
          <span className="text-[0.56em] text-signal">
            <Typed text={t("make")} />
          </span>
        </span>
      </p>

      <div className="mt-16 grid gap-x-16 gap-y-12 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 className="display text-5xl">{t("title")}</h2>
          <p className="tagline mt-4 text-xl">{t("subtitle")}</p>
          <p className="mt-10 font-medium">
            {t("or_email")}
            <br />
            <a
              href={`mailto:${profile.email}`}
              className="tagline text-xl decoration-2 underline-offset-4 hover:underline sm:text-2xl"
            >
              {profile.email}
            </a>
          </p>
          <p className="mt-6 font-medium">{t("or_find_me")}</p>
          <div className="mt-1 flex gap-6">
            {profile.socials.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="tagline text-xl decoration-2 underline-offset-4 hover:underline sm:text-2xl"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
