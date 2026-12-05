"use client";

import { useState } from "react";

/**
 * Google Maps embed that loads only after a click: faster pages and no third-party
 * cookies until the visitor asks for the map.
 */
export function MapEmbed({ embedUrl, linkUrl, address }: { embedUrl: string; linkUrl: string; address: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-rose bg-blush md:aspect-auto md:h-full md:min-h-[24rem]">
        {show ? (
          <iframe
            src={embedUrl}
            title={`Карта: ${address}`}
            className="absolute inset-0 size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <>
            <StreetSketch />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <p className="max-w-[22ch] bg-petal px-3 py-1 font-display text-xl text-wine">{address}</p>
              <button
                type="button"
                onClick={() => setShow(true)}
                className="inline-flex min-h-12 items-center rounded-ui bg-wine px-6 font-semibold text-white transition-colors hover:bg-plum"
              >
                Покажи картата
              </button>
              <p className="max-w-[34ch] bg-petal/90 px-2 text-small text-plum">
                Картата се зарежда от Google след натискане.
              </p>
            </div>
          </>
        )}
      </div>
      <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-block">
        Отвори в Google Maps
      </a>
    </div>
  );
}

/** Decorative street sketch in brand colours (not a real map). */
function StreetSketch() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
      <rect width="400" height="300" fill="#EEAAC3" />
      <g fill="none" stroke="#F1DFDD" strokeLinecap="round">
        <path d="M-10 190 C 90 170, 180 200, 410 150" strokeWidth="18" />
        <path d="M120 -10 L 150 310" strokeWidth="12" />
        <path d="M290 -10 C 270 90, 300 200, 260 310" strokeWidth="10" />
        <path d="M-10 70 L 410 40" strokeWidth="8" />
        <path d="M-10 260 L 160 240" strokeWidth="6" />
      </g>
      <g fill="#F1DFDD" opacity=".55">
        <rect x="20" y="95" width="70" height="55" />
        <rect x="175" y="80" width="80" height="60" />
        <rect x="320" y="70" width="60" height="50" />
        <rect x="180" y="215" width="60" height="60" />
        <rect x="310" y="200" width="70" height="70" />
      </g>
      <path d="M214 178c0-11 8-19 18-19s18 8 18 19c0 13-18 30-18 30s-18-17-18-30Z" fill="#D86587" />
      <circle cx="232" cy="177" r="6" fill="#F1DFDD" />
    </svg>
  );
}
