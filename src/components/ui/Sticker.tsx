/**
 * White text on rose passes contrast only at 24 px+, so the sticker carries just the big price.
 * Round promo sticker with a peeled corner. The only playful graphic on the site –
 * used for the promotion only.
 */
export function Sticker({
  value,
  size = "md",
  className = "",
}: {
  value: string;
  size?: "md" | "lg";
  className?: string;
}) {
  const dim = size === "lg" ? "size-36 md:size-44" : "size-28 md:size-32";
  const text = size === "lg" ? "text-[2.75rem] md:text-[3.25rem]" : "text-[2.25rem] md:text-[2.5rem]";
  return (
    <div className={`relative ${dim} -rotate-6 ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full drop-shadow-[0_6px_10px_rgb(74_32_42/0.18)]" aria-hidden="true">
        {/* Sticker body with the bottom-right corner peeled away */}
        <path
          d="M50 2a48 48 0 0 1 47.5 54.6c-.3 2-1.5 3.3-3.4 3.7L79 63.6c-6.5 1.4-11.6 6.6-13 13.1l-3.4 15.4c-.4 1.9-1.8 3.2-3.7 3.5A48 48 0 1 1 50 2Z"
          fill="#D86587"
        />
        {/* The peeled-back flap */}
        <path
          d="M96 61.5 79.4 65c-5.9 1.3-10.5 6-11.8 11.9l-3.6 16.4c11.9-4.8 22.6-14.3 28.5-26.2Z"
          fill="#EEAAC3"
        />
        <path
          d="M79.4 65c-5.9 1.3-10.5 6-11.8 11.9"
          fill="none"
          stroke="#4A202A"
          strokeOpacity=".15"
          strokeWidth="1"
        />
      </svg>
      <div className="relative flex size-full flex-col items-center justify-center pb-2 pr-2 text-center text-white">
        <span className={`font-display leading-none ${text}`}>{value}</span>
      </div>
    </div>
  );
}
