import type { ReactNode } from "react";
import { Bow } from "@/components/brand/Bow";
import { reveal } from "@/lib/reveal";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-site px-5 sm:px-8 ${className}`}>{children}</div>;
}

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  /** "petal" paints a soft pink band; the default is the white page. */
  tone?: "white" | "petal";
  /** Draws the cornice (double line) above the section. */
  cornice?: boolean;
  labelledBy?: string;
};

export function Section({ id, children, className = "", tone = "white", cornice = false, labelledBy }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`${tone === "petal" ? "bg-petal" : ""} ${className}`}
    >
      {cornice && (
        <Container>
          <div className="cornice origin-left" aria-hidden="true" {...reveal("line")} />
        </Container>
      )}
      <div className="py-24 md:py-36">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  title,
  intro,
  className = "",
}: {
  id?: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`max-w-[40rem] ${className}`}>
      <h2 id={id} className="text-h2 text-balance" {...reveal("up")}>
        {title}
      </h2>
      <Bow align="left" className="mt-5" {...reveal("left", 100)} />
      {intro && (
        <p className="mt-5 max-w-[60ch] leading-relaxed text-plum/85" {...reveal("up", 150)}>
          {intro}
        </p>
      )}
    </div>
  );
}
