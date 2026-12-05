import type { Metadata } from "next";
import { ArchImage } from "@/components/ui/ArchImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";
import { getSettings } from "@/lib/data/public";
import { phoneToTel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Благодарим",
  robots: { index: false, follow: false },
};

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const [{ n }, settings] = await Promise.all([searchParams, getSettings()]);
  const number = n && /^SH-[A-Z0-9-]{1,20}$/.test(n) ? n : null;

  return (
    <Container className="grid items-center gap-12 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
      <div>
        <h1 className="text-display">Благодарим!</h1>
        {number && (
          <p className="mt-6 text-lg">
            Номерът на заявката ти е <strong className="font-display text-h3 font-normal text-wine">{number}</strong>.
          </p>
        )}
        <div className="panel mt-8 max-w-xl">
          <p className="font-display text-h3 text-wine">Заявката е потвърдена, след като ти се обадим.</p>
          <p className="mt-2">
            Ще ти позвъним в работно време, за да уточним детайлите. Ако бързаш, обади се на{" "}
            <a href={`tel:${phoneToTel(settings.phone)}`} className="link tabular-nums">
              {settings.phone}
            </a>
            {number ? " и кажи номера." : "."}
          </p>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href="/">Към началото</ButtonLink>
          <ButtonLink href="/menu" variant="quiet">
            Виж менюто
          </ButtonLink>
        </div>
      </div>
      <ArchImage
        src={PHOTOS.tarteleti.src}
        alt={PHOTOS.tarteleti.alt}
        ratio="3 / 4"
        sizes="(min-width: 768px) 22rem, 70vw"
        framed
        className="mx-auto w-full max-w-[16rem] md:max-w-[22rem]"
      />
    </Container>
  );
}
