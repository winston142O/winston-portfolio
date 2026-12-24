import { getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";

export async function Footer() {
  const t = await getTranslations("Footer");

  return (
    <footer className="flex flex-wrap items-end justify-between gap-6 border-t-2 border-ink bg-paper px-5 py-10 sm:px-8">
      <p className="display text-[min(18vw,8rem)]">{t("end")}</p>
      <p className="billing text-right">
        © {new Date().getFullYear()} <b>{profile.name}</b>
        <br />
        <a href="#" className="underline-offset-4 hover:underline">
          {t("top")} ↑
        </a>
      </p>
    </footer>
  );
}
