import type { Metadata } from "next";
import { Faq } from "@/components/site/Faq";
import { PageIntro } from "@/components/site/PageIntro";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { getFaqs, getSettings } from "@/lib/data/public";
import { phoneToTel } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Често задавани въпроси",
  description:
    "Въпроси и отговори за сладкарница Sweet House – Розовата къща в Стамболийски: адрес, работно време, поръчки и плащане.",
  alternates: { canonical: "/vaprosi" },
};

export default async function FaqsPage() {
  const [faqs, settings] = await Promise.all([getFaqs(), getSettings()]);
  return (
    <>
      <PageIntro title="Въпроси">
        <p>Най-честото, което ни питат – на едно място. Ако не намираш отговор, обади се.</p>
        <div className="mt-8">
          <ButtonLink href={`tel:${phoneToTel(settings.phone)}`}>Обади се: {settings.phone}</ButtonLink>
        </div>
      </PageIntro>
      <Section cornice labelledBy="faq-list">
        <Container>
          <h2 id="faq-list" className="sr-only">
            Списък с въпроси
          </h2>
          {faqs.length > 0 ? (
            <Faq items={faqs} />
          ) : (
            <p className="text-lg text-plum/80">Скоро ще добавим въпроси тук. Обади се на {settings.phone}.</p>
          )}
        </Container>
      </Section>
    </>
  );
}
