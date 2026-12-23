import type { Metadata } from "next";
import { Inter_Tight, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/content/types";
import { siteUrl } from "@/site";
import { NightScript } from "@/components/NightScript";
import { StructuredData } from "@/components/StructuredData";
import "../globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const descriptions: Record<string, string> = {
  en: "Winston Pichardo, full-stack software engineer in Santo Domingo, Dominican Republic. 8 years building SaaS platforms, payment systems and cloud apps. Open for freelance work.",
  es: "Winston Pichardo, ingeniero de software full-stack en Santo Domingo, República Dominicana. 8 años construyendo plataformas SaaS, sistemas de pago y aplicaciones en la nube. Disponible para proyectos freelance.",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const description = descriptions[locale] ?? descriptions.en;
  return {
    metadataBase: new URL(siteUrl),
    title: "Winston Pichardo · Software Engineer",
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", es: "/es" },
    },
    openGraph: {
      type: "website",
      url: `/${locale}`,
      title: "Winston Pichardo · Software Engineer",
      description,
      siteName: "Winston Pichardo",
      locale: locale === "es" ? "es_DO" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: "Winston Pichardo · Software Engineer",
      description,
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${interTight.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper font-sans text-ink">
        <NightScript />
        <StructuredData locale={locale as Locale} />

        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
