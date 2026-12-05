import type { HTMLAttributes } from "react";

type BowProps = HTMLAttributes<HTMLDivElement> & {
  /** "center" draws a hairline on both sides; "left" starts with the bow and one line after it. */
  align?: "center" | "left";
};

/** The Sweet House bow between thin rose lines – the small flourish under headings. */
export function Bow({ align = "center", className = "", ...rest }: BowProps) {
  const line = <span className="h-px w-10 bg-rose/70 sm:w-12" />;
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-3 ${align === "center" ? "justify-center" : ""} ${className}`}
      {...rest}
    >
      {align === "center" && line}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/bow.png" alt="" width={258} height={196} className="h-auto w-9 shrink-0 sm:w-10" />
      {line}
    </div>
  );
}
