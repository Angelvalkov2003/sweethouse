import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-site px-5 sm:px-8 ${className}`}>{children}</div>;
}

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  /** "blush" paints the section background; default is the site petal. */
  tone?: "petal" | "blush";
  /** Draws the cornice (double line) above the section. */
  cornice?: boolean;
  labelledBy?: string;
};

export function Section({ id, children, className = "", tone = "petal", cornice = false, labelledBy }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`${tone === "blush" ? "bg-blush" : ""} ${className}`}
    >
      {cornice && (
        <Container>
          <div className="cornice" aria-hidden="true" />
        </Container>
      )}
      <div className="py-20 md:py-28">{children}</div>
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
      <h2 id={id} className="text-h2">
        {title}
      </h2>
      {intro && <p className="mt-4 max-w-[62ch]">{intro}</p>}
    </div>
  );
}
