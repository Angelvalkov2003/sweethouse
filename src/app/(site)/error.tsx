"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-20 md:py-28">
      <div className="panel max-w-2xl">
        <h1 className="text-h2">Нещо се обърка.</h1>
        <p className="mt-4">Опитай отново след малко. Ако бързаш, обади ни се на 0885 299 977.</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button onClick={reset}>Опитай пак</Button>
          <ButtonLink href="tel:+359885299977" variant="quiet">
            Обади се
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
