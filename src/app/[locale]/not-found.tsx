import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <main className="flex min-h-svh flex-col justify-between overflow-hidden px-5 py-6 sm:px-8">
      <p className="text-lg font-extrabold tracking-[-0.04em]">Winston Pichardo</p>
      <p
        aria-hidden
        className="display self-center text-[min(44vw,60svh)] [text-shadow:0.09em_0_0_var(--color-signal),0.18em_0_0_var(--color-peach),-0.09em_0_0_var(--color-tan)]"
      >
        404
      </p>
      <div>
        <h1 className="display text-[min(11vw,7rem)]">{t("title")}</h1>
        <p className="tagline mt-4 text-xl">{t("body")}</p>
        <Link
          href="/"
          className="offset mt-8 inline-block border-2 border-ink bg-ink px-5 py-2.5 text-sm font-bold text-paper"
        >
          ← {t("back")}
        </Link>
      </div>
    </main>
  );
}
