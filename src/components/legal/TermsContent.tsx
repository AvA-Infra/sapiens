/**
 * Termos de uso da plataforma Aprovação PISM, mostrados em /termos e aceitos na ativação do acesso (/ativar).
 * A versão aceita fica gravada em acessos.termos_versao (TERMS_VERSION em src/lib/pism/activation-actions.ts):
 * ao mudar este texto, troque a versão.
 *
 * REVISÃO JURÍDICA PENDENTE: rascunho técnico, não é texto jurídico final. Antes do lançamento, um advogado
 * precisa revisar (razão social, CNPJ, foro, regras de cancelamento e reembolso, uso de imagem de menores).
 */
import { showPending } from "@/components/ui/Section";

export function TermsContent({ className }: { className?: string }) {
  const h2 = "text-2xl font-bold text-navy-900";
  return (
    <div className={className ?? "max-w-3xl space-y-5 text-lg"}>
      {showPending ? (
        <p className="rounded-card border border-dashed border-highlight/50 bg-soft p-4 text-base text-ink-soft">
          <strong className="font-mono text-sm text-brand">[PREENCHER]</strong>{" "}
          Rascunho técnico. Revise com a escola e um advogado antes de publicar:
          razão social, CNPJ, foro, cancelamento e reembolso.
        </p>
      ) : null}

      <h2 className={h2}>Matrícula e acesso</h2>
      <p>
        A matrícula é feita diretamente com a escola, pelo WhatsApp ou
        presencialmente. Depois dela, o aluno recebe um código de ativação de
        uso único para criar o login na plataforma. O acesso vale pelo período
        combinado na matrícula. Condições, valores, cancelamento e reembolso são
        combinados com a escola nesse momento; o site não faz cobranças.
      </p>

      <h2 className={h2}>Conta pessoal, um aparelho por vez</h2>
      <p>
        O login é pessoal e intransferível. A conta funciona em um aparelho por
        vez: ao entrar em outro, o anterior sai. As trocas de aparelho têm
        limite semanal. Compartilhar o login, gravar a tela, baixar, copiar ou
        redistribuir vídeos, questões e materiais não é permitido e pode levar
        ao bloqueio do acesso. Os vídeos exibem o e-mail do aluno como marca
        d’água.
      </p>

      <h2 className={h2}>Menores de idade</h2>
      <p>
        Quem tem menos de 18 anos usa a plataforma com o conhecimento e a
        concordância do responsável legal, cujos dados de contato ficam
        registrados na matrícula.
      </p>

      <h2 className={h2}>Conteúdo e resultados</h2>
      <p>
        Aulas, questões autorais, simulados e materiais pertencem ao Aprovação
        PISM e aos seus professores. Questões de provas anteriores do PISM são
        identificadas como tal. A calculadora e as projeções de nota são
        estimativas; o que vale é o edital oficial da UFJF. Resultados
        individuais variam e não são garantidos.
      </p>

      <h2 className={h2}>Convivência</h2>
      <p>
        Dúvidas, anotações e mensagens devem respeitar colegas e professores.
        Mensagens ofensivas podem ser removidas e levar ao bloqueio do acesso.
      </p>
    </div>
  );
}
