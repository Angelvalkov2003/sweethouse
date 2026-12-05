import type { ReactNode } from "react";
import { Bow } from "@/components/brand/Bow";
import { Container } from "@/components/ui/Section";

export function PageIntro({ title, children, aside }: { title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <Container className="pb-12 pt-12 md:pb-16 md:pt-20">
      <div className={aside ? "grid items-end gap-10 md:grid-cols-[1.2fr_0.8fr]" : ""}>
        <div>
          <h1 className="text-display">{title}</h1>
          <Bow align="left" className="mt-6" />
          {children && <div className="mt-5 max-w-[56ch] text-lg">{children}</div>}
        </div>
        {aside}
      </div>
    </Container>
  );
}
