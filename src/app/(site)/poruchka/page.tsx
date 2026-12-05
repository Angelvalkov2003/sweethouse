import type { Metadata } from "next";
import { MenuOrderForm } from "@/components/forms/MenuOrderForm";
import { PageIntro } from "@/components/site/PageIntro";
import { Container } from "@/components/ui/Section";
import { getSettings } from "@/lib/data/public";
import { toFormSettings } from "@/lib/form-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Моята поръчка",
  description: "Изпрати заявка за продукти от менюто на Sweet House – Розовата къща. Ще ти се обадим, за да потвърдим.",
  alternates: { canonical: "/poruchka" },
  robots: { index: false, follow: true },
};

export default async function OrderPage() {
  const settings = await getSettings();
  return (
    <>
      <PageIntro title="Моята поръчка">
        <p>Това не е онлайн магазин: изпращаш заявка, а ние ти се обаждаме, за да я потвърдим. Без регистрация и без плащане онлайн.</p>
      </PageIntro>
      <Container className="pb-24">
        <MenuOrderForm settings={toFormSettings(settings)} />
      </Container>
    </>
  );
}
