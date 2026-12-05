/** Google Maps embed, shown straight away (the browser loads it as it scrolls into view). */
export function MapEmbed({ embedUrl, linkUrl, address }: { embedUrl: string; linkUrl: string; address: string }) {
  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-rose/60 bg-blush/40 md:aspect-auto md:h-full md:min-h-[26rem]">
        <iframe
          src={embedUrl}
          title={`Карта: ${address}`}
          className="absolute inset-0 size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="link mt-4 inline-block">
        Отвори в Google Maps
      </a>
    </div>
  );
}
