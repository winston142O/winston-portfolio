import { setRequestLocale } from "next-intl/server";
import { Register } from "@/components/poster/Register";
import { Loader } from "@/components/Loader";
import { Header } from "@/components/Header";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Stack } from "@/components/sections/Stack";
import { Projects } from "@/components/sections/Projects";
import { Education } from "@/components/sections/Education";
import { Contact } from "@/components/sections/Contact";
import { AfterDark } from "@/components/sections/AfterDark";
import { Footer } from "@/components/sections/Footer";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Loader />
      <Register />
      <Header />
      <main className="relative z-10 flex-1">
        <Hero />
        <About />
        <Experience />
        <Stack />
        <Projects />
        <Education />
        <Contact />
        <AfterDark />
      </main>
      <Footer />
    </>
  );
}
