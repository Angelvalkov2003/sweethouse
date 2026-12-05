import { SiteChrome } from "@/components/layout/SiteChrome";
import { ArchImage } from "@/components/ui/ArchImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";

export default function NotFound() {
  return (
    <SiteChrome>
      <Container className="grid items-center gap-12 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
        <div>
          <h1 className="text-display">Тази страница я изядохме.</h1>
          <p className="mt-6 max-w-[48ch] text-lg">
            Или никога не я е имало. Но тортите и кафето са си на мястото.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href="/">Към началото</ButtonLink>
            <ButtonLink href="/menu" variant="quiet">
              Виж менюто
            </ButtonLink>
          </div>
        </div>
        <ArchImage
          src={PHOTOS.kolednaElha.src}
          alt={PHOTOS.kolednaElha.alt}
          ratio="3 / 4"
          sizes="(min-width: 768px) 22rem, 70vw"
          framed
          className="mx-auto w-full max-w-[16rem] md:max-w-[22rem]"
        />
      </Container>
    </SiteChrome>
  );
}
