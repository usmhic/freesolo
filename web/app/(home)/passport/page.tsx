import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { getLang } from "@/lib/i18n/server";
import { PassportScreen } from "@/components/play/passport-screen";

export const metadata: Metadata = {
  title: "My passport",
  description: "Your travel rank, your miles, and a stamp for every history mission you've solved, city by city.",
};

export default async function PassportPage() {
  const [session, lang] = await Promise.all([getSession(), getLang()]);
  return <PassportScreen key={lang} signedIn={!!session} />;
}
