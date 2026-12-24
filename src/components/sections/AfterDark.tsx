import { getTranslations } from "next-intl/server";
import { Game } from "./Game";
import { Terminal } from "./Terminal";

/** The reel after the credits: the games and the shell, printed in reverse. */
export async function AfterDark() {
  const t = await getTranslations("Fun");

  return (
    <div className="day-print border-y-2 border-paper/20 bg-ink px-5 py-24 text-paper sm:px-8 sm:py-32">
      <h2 className="display reg text-[min(13vw,9rem)]">{t("heading")}</h2>
      <p className="tagline mt-5 max-w-xl text-xl text-paper/80">
        {t("subtitle")}
      </p>
      <div className="mt-16 grid grid-cols-1 gap-x-12 gap-y-20 *:min-w-0 xl:grid-cols-2">
        <Game />
        <Terminal />
      </div>
    </div>
  );
}
