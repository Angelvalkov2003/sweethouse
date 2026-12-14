import Link from "next/link";
import type { MouseEvent } from "react";
import { SITE_NAME } from "@/config/site";

/** The logo files, converted 1:1 from the EPS sources and recoloured to brand wine (#76172D). */
export function Logo({ variant = "horizontal", className = "" }: { variant?: "horizontal" | "primary"; className?: string }) {
  const src = variant === "horizontal" ? "/brand/logo-horizontal.svg" : "/brand/logo-primary.svg";
  const [w, h] = variant === "horizontal" ? [2120, 813] : [953, 1192];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={SITE_NAME} width={w} height={h} className={`h-auto ${className}`} />
  );
}

export function LogoLink({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center py-2 ${className}`}
      aria-label={`${SITE_NAME} – начало`}
    >
      <Logo className="w-[8.5rem] md:w-[10rem]" />
    </Link>
  );
}
