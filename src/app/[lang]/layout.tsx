import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DM_Serif_Display, Plus_Jakarta_Sans } from "next/font/google";
import { LANGS, META, isLang } from "@/lib/i18n";
import "../globals.css";

const display = DM_Serif_Display({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });

// Both language versions (/id and /en) are built ahead of time.
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const m = META[isLang(lang) ? lang : "en"];
  return {
    title: m.title,
    description: m.description,
    alternates: { languages: { id: "/id", en: "/en" } },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
