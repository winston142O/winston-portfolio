import { getLocale, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { HeaderControls } from "@/components/HeaderControls";
import { ScrollProgress } from "@/components/poster/ScrollProgress";

const links = ["about", "experience", "projects", "education", "contact"] as const;

export async function Header() {
  const t = await getTranslations("Nav");
  const locale = await getLocale();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b-2 border-ink bg-paper px-5 sm:px-8">
      <a href="#" className="text-lg font-extrabold tracking-[-0.04em]">
        Winston Pichardo
      </a>
      <nav className="flex items-center gap-6 text-sm font-bold tracking-tight">
        {links.map((id) => (
          <a
            key={id}
            href={`#${id}`}
            className="hidden decoration-2 underline-offset-4 hover:underline md:block"
          >
            {t(id)}
          </a>
        ))}
        <a
          href="#game"
          className="hidden text-signal decoration-2 underline-offset-4 hover:underline md:block"
        >
          {t("fun")}
        </a>
        <HeaderControls
          locales={[...routing.locales]}
          current={locale}
          nightLabel={t("night")}
        />
      </nav>
      <ScrollProgress />
    </header>
  );
}
