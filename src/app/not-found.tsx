import { LostPage } from "@/components/layout/LostPage";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <LostPage
      code="Erro 404"
      title="Esta página saiu da órbita."
      lead="O endereço pode ter mudado ou nunca ter existido. Volte ao início ou vá direto para o seu curso."
      actions={
        <>
          <Button href="/" size="lg">
            Voltar ao início
          </Button>
          <Button href="/quem-cursa-aprova" size="lg" variant="secondary">
            Ver aprovados
          </Button>
        </>
      }
    />
  );
}
