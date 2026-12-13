import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { getSettings } from "@/lib/data/public";
import { phoneToTel } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Доставки и срокове",
  description: "Къде и как доставяме, срокове за изработка на торти и поръчки от Sweet House – Розовата къща.",
  alternates: { canonical: "/dostavki" },
};

export default async function DeliveryPage() {
  const settings = await getSettings();
  if (!settings.delivery_text?.trim()) notFound();

  return (
    <PageIntro title={settings.delivery_title}>
      <div className="max-w-[40rem] space-y-5 whitespace-pre-line leading-relaxed text-plum/90">
        {settings.delivery_text.trim()}
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <ButtonLink href="/torti-po-poruchka#zayavka">Поръчай торта</ButtonLink>
        <a href={`tel:${phoneToTel(settings.phone)}`} className="link text-lg">
          {settings.phone}
        </a>
      </div>
    </PageIntro>
  );
}
