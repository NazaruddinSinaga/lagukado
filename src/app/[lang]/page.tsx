import { notFound } from "next/navigation";
import SongMaker from "@/components/SongMaker";
import { isLang } from "@/lib/i18n";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <SongMaker initialLang={lang} />;
}
