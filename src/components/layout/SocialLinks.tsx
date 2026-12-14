import type { ReactNode } from "react";

export type SocialUrls = { instagram: string | null; facebook: string | null; tiktok: string | null };

const ICONS: Record<keyof SocialUrls, { label: string; icon: ReactNode }> = {
  instagram: {
    label: "Instagram",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17.2" cy="6.8" r="1.05" fill="currentColor" />
      </>
    ),
  },
  facebook: {
    label: "Facebook",
    icon: (
      <path
        fill="currentColor"
        d="M13.6 21v-7.7h2.6l.4-3h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.6V21h3z"
      />
    ),
  },
  tiktok: {
    label: "TikTok",
    icon: (
      <path
        fill="currentColor"
        d="M16.3 3h-3v12.3a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7l-.8-.1a5.7 5.7 0 1 0 5.6 5.7V9.1a7.2 7.2 0 0 0 4.2 1.3V7.4a4.2 4.2 0 0 1-4.2-4.4z"
      />
    ),
  },
};

const EMAIL_ICON = (
  <path
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
    d="M4 7.5h16v9H4v-9zm0 0l8 5.5 8-5.5"
  />
);

const chip =
  "inline-flex size-12 items-center justify-center rounded-full border border-rose/45 bg-petal text-wine transition-colors hover:border-rose hover:bg-blush/50";

/** Round petal buttons for the social profiles that are filled in (optional email too). */
export function SocialLinks({
  urls,
  email,
  className = "",
}: {
  urls: SocialUrls;
  email?: string | null;
  className?: string;
}) {
  const items = (Object.keys(ICONS) as (keyof SocialUrls)[]).filter((k) => urls[k]);
  if (items.length === 0 && !email) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-3 ${className}`}>
      {items.map((k) => (
        <li key={k}>
          <a href={urls[k]!} target="_blank" rel="noopener noreferrer" className={chip}>
            <span className="sr-only">{ICONS[k].label}</span>
            <svg viewBox="0 0 24 24" className="size-[1.35rem]" aria-hidden="true">
              {ICONS[k].icon}
            </svg>
          </a>
        </li>
      ))}
      {email && (
        <li>
          <a href={`mailto:${email}`} className={chip}>
            <span className="sr-only">Имейл</span>
            <svg viewBox="0 0 24 24" className="size-[1.35rem]" aria-hidden="true">
              {EMAIL_ICON}
            </svg>
          </a>
        </li>
      )}
    </ul>
  );
}
