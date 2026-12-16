import type { Metadata } from "next";
import { VisitUs } from "@/components/site/VisitUs";
import { getSettings } from "@/lib/data/public";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Посети ни – сладкарница в Стамболийски",
  description:
    "Сладкарница Sweet House – Розовата къща: ул. „Търговска“ 78, Стамболийски. Телефон 0885 299 977. Отворено всеки ден 08:00 – 20:00. Безплатно паркиране пред входа.",
  alternates: { canonical: "/kontakti" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  return <VisitUs settings={settings} />;
}
