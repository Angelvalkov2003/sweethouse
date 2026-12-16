import { Fragment, type CSSProperties } from "react";
import { Bow } from "@/components/brand/Bow";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { HeroVideo } from "@/components/site/HeroVideo";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { SmartImage } from "@/components/ui/SmartImage";
import { PHOTOS } from "@/config/site";
import { phoneToTel } from "@/lib/format";
import { heroVideoPoster, imageAtWidth } from "@/lib/media";
import type { SiteSettings } from "@/types/database";

type HomeHeroProps = {
  settings: SiteSettings;
  secondary: { href: string; label: string };
};

/**
 * Splits words into letters that are "written" one after another (`.sh-ink`, delay from --i).
 * Each word stays unbroken; `from` continues the letter count from the previous line.
 */
function inkWords(words: string[], from: number) {
  let i = from;
  return words.map((word, w) => (
    <Fragment key={word}>
      {w > 0 && " "}
      <span className="sh-ink-word">
        {Array.from(word).map((ch, c) => (
          <span key={c} className="sh-ink" style={{ "--i": i++ } as CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </Fragment>
  ));
}

/**
 * "The shop window": an oversized two-line headline whose second line steps onto the
 * interior photograph, which hangs on a petal wall inside a moulding-like double frame.
 * A small framed cake is pinned over its corner; the brand runs vertically beside it.
 * Phones get their own composition (photo bleeds right, label in the left margin).
 * The admin hero video/image replaces the interior photo. Styles: `.sh-hero*` in globals.css.
 */
export function HomeHero({ settings, secondary }: HomeHeroProps) {
  const adminImage = settings.hero_image_url;
  const video = settings.hero_video_url;

  return (
    <section aria-labelledby="hero-heading" className="sh-hero">
      <Container className="sh-hero__grid">
        <h1 id="hero-heading" className="sh-hero__title">
          <span className="sr-only">Заслужаваш торта и кафе.</span>
          <span aria-hidden="true">
            <span className="sh-hero__line">
              <span>{inkWords(["Заслужаваш"], 0)}</span>
            </span>{" "}
            <span className="sh-hero__line sh-hero__line--second">
              {/* "и кафе." stays together, so phones break after "торта". */}
              <span className="sh-hero__tab">{inkWords(["торта", "и кафе."], 10)}</span>
            </span>
          </span>
        </h1>

        <div className="sh-hero__media">
          <span aria-hidden="true" className="sh-hero__wall" />
          <p aria-hidden="true" className="sh-hero__vertical">
            Sweet House · Розовата къща
          </p>

          <div className="sh-hero__frame">
            <div className="sh-hero__photo">
              {video ? (
                <HeroVideo
                  src={video}
                  poster={
                    adminImage
                      ? imageAtWidth(adminImage, 1200)
                      : (heroVideoPoster(video, 1200) ?? PHOTOS.heroPhone.src)
                  }
                />
              ) : (
                <SmartImage
                  src={adminImage ?? PHOTOS.heroPhone.src}
                  alt={adminImage ? "" : PHOTOS.heroPhone.alt}
                  fill
                  priority
                  sizes="(min-width: 1280px) 30rem, (min-width: 1024px) 38vw, 86vw"
                  className="object-cover object-[50%_42%] sh-hero__img"
                />
              )}
            </div>
          </div>

          <div className="sh-hero__pin">
            <div className="sh-hero__pin-photo">
              <SmartImage
                src={PHOTOS.tortaByala.src}
                alt={PHOTOS.tortaByala.alt}
                fill
                sizes="(min-width: 1024px) 12rem, 34vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="sh-hero__copy">
          <Bow align="left" className="hero-bow" />
          <p className="sh-hero__lede">
            Розовата къща на ул.&nbsp;„Търговска“ 78 в&nbsp;Стамболийски. Торти по поръчка, бенто торти, авторски
            десерти и bubble tea – всичко правим тук, на място.
          </p>
          <div className="sh-hero__actions">
            {/* On phones the cake order already sits in the fixed bottom bar. */}
            <ButtonLink href="/torti-po-poruchka#zayavka" className="sh-hero__cta max-sm:hidden">
              Поръчай торта
            </ButtonLink>
            <ButtonLink href={secondary.href} variant="quiet" className="min-h-11 px-1! text-lg">
              {secondary.label}
            </ButtonLink>
          </div>
        </div>

        <div className="sh-hero__rail">
          <OpenStatus hours={settings.opening_hours} className="font-medium" />
          <a href={`tel:${phoneToTel(settings.phone)}`} className="link inline-flex min-h-11 items-center tabular-nums">
            {settings.phone}
          </a>
        </div>
      </Container>
    </section>
  );
}
