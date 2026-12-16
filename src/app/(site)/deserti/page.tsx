import type { Metadata } from "next";
import { DessertsCatalog } from "@/components/site/DessertsCatalog";
import { PageIntro } from "@/components/site/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { getDesserts, getSettings } from "@/lib/data/public";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Нашите десерти",
  description:
    "Десерти от сладкарница Sweet House – Розовата къща в Стамболийски. Разгледай каталога, виж грамаж и описание и добави в количката.",
  alternates: { canonical: "/deserti" },
};

export default async function DessertsPage() {
  const [desserts, settings] = await Promise.all([getDesserts(), getSettings()]);

  return (
    <>
      <PageIntro title="Нашите десерти">
        <p>Избери какво ти се яде – отвори картата за описание и грамаж, или добави направо в количката.</p>
        {settings.orders_enabled && (
          <div className="mt-8">
            <ButtonLink href="/poruchka" variant="secondary">
              Моята поръчка
            </ButtonLink>
          </div>
        )}
      </PageIntro>

      <Section cornice labelledBy="desserts-grid">
        <Container>
          <h2 id="desserts-grid" className="sr-only">
            Каталог
          </h2>
          {desserts.length === 0 ? (
            <p className="max-w-[40ch] text-lg text-plum/80">
              Скоро тук ще имаме десертите от витрината. Дотогава разгледай{" "}
              <a href="/torti-po-poruchka" className="link">
                тортите по поръчка
              </a>{" "}
              или се обади на {settings.phone}.
            </p>
          ) : (
            <DessertsCatalog items={desserts} />
          )}
        </Container>
      </Section>
    </>
  );
}
