"use client";

import { useEffect } from "react";
import { LostPage } from "@/components/layout/LostPage";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <LostPage
      code="Algo deu errado"
      title="A página tropeçou no caminho."
      lead="Já registramos o erro. Tente de novo; se continuar, fale com a gente pelo WhatsApp."
      actions={
        <>
          <Button type="button" size="lg" onClick={reset}>
            Tentar de novo
          </Button>
          <Button href="/" size="lg" variant="secondary">
            Voltar ao início
          </Button>
        </>
      }
    />
  );
}
