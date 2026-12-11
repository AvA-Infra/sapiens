import type { Metadata } from "next";
import { PageHeader, Section, showPending } from "@/components/ui/Section";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidade",
  description:
    "Como o Aprovação PISM coleta, usa e protege seus dados pessoais, conforme a LGPD.",
  path: "/privacidade",
});

const h2 = "text-3xl font-bold text-navy-900";

export default function PrivacidadePage() {
  return (
    <>
      <PageHeader
        title="Política de privacidade"
        crumbs={[{ label: "Privacidade", href: "/privacidade" }]}
      />
      <Section compactTop>
        <div className="max-w-3xl space-y-5 text-lg">
          {showPending ? (
            <p className="rounded-card border border-dashed border-highlight/50 bg-soft p-4 text-base text-ink-soft">
              <strong className="font-mono text-sm text-brand">
                [PREENCHER]
              </strong>{" "}
              Rascunho técnico. Revise com a escola (e, de preferência, com um
              advogado) antes de publicar: razão social, CNPJ e canal do
              encarregado de dados.
            </p>
          ) : null}

          <h2 className={h2}>Quais dados coletamos</h2>
          <p>
            Nome, e-mail, telefone (opcional) e a mensagem enviada pelo
            formulário de contato. Para alunos: nome, WhatsApp e e-mail; nome e
            WhatsApp do responsável, quando o aluno é menor de idade; a senha
            (guardada só como código criptografado); a turma e a validade do
            acesso; o aceite dos termos (data e versão); o progresso nas aulas,
            as anotações, as dúvidas, as respostas das questões e dos simulados
            (inclusive fotos de respostas escritas); o plano de estudos; e, para
            manter a conta em um aparelho por vez, o tipo de aparelho e
            navegador e o endereço de internet aproximado (sem o último bloco).
          </p>
          <p>
            O código de ativação é guardado apenas como código criptografado
            (hash), nunca em texto legível.
          </p>

          <h2 className={h2}>Para que usamos</h2>
          <p>
            Responder seu contato, gerenciar matrículas e o acesso à plataforma,
            proteger a conta contra compartilhamento, corrigir simulados, montar
            o plano de estudos e mostrar o desempenho ao aluno e aos professores
            da turma. O ranking dos simulados mostra apenas o primeiro nome ou o
            apelido escolhido pelo aluno. Não vendemos dados e não há cobranças
            pelo site.
          </p>

          <h2 className={h2}>Com quem os dados passam</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Supabase:</strong> hospedagem do banco de dados e do login
              da plataforma.
            </li>
            <li>
              <strong>
                Provedores de vídeo (YouTube, Bunny ou Panda Video):
              </strong>{" "}
              entrega das videoaulas aos alunos matriculados.
            </li>
            <li>
              <strong>Zoom:</strong> aulas ao vivo, quando a escola usa o Zoom.
              Ao entrar numa aula, o Zoom recebe o seu nome de exibição.
            </li>
            <li>
              <strong>Upstash:</strong> contagem de tentativas (limite contra
              robôs) no login e na ativação, pelo endereço de internet.
            </li>
            <li>
              <strong>Cloudflare Turnstile:</strong> verificação anti-robô no
              formulário de contato, quando ativada.
            </li>
            <li>
              <strong>Instagram (Meta):</strong> a página “Quem cursa, aprova”
              permite abrir as publicações originais da escola. Cada publicação
              só é carregada quando você clica em “Ver a publicação”; a partir
              daí o Instagram pode definir cookies e coletar dados de navegação,
              conforme a política da própria Meta.
            </li>
            <li>
              <strong>Google Maps:</strong> mapas nas páginas de contato e
              estrutura. O mapa só é carregado se você permitir conteúdos de
              terceiros no aviso de cookies ou clicar em “Carregar mapa”; a
              partir daí vale a política do Google.
            </li>
            <li>
              <strong>WhatsApp (Meta):</strong> os botões de WhatsApp e o
              agendamento de visita apenas abrem uma conversa no aplicativo com
              uma mensagem pronta. O site não envia nem guarda o que você
              escreve lá.
            </li>
            <li>
              <strong>Anthropic (assistente virtual):</strong> quando o
              assistente de dúvidas está ativo, as perguntas que você escreve
              nele são enviadas à Anthropic, que gera as respostas. O site não
              guarda a conversa; não escreva dados pessoais ou sensíveis no
              assistente.
            </li>
            <li>
              <strong>Vercel:</strong> hospedagem do site e estatísticas de
              visita anônimas (veja abaixo).
            </li>
          </ul>

          <h2 className={h2}>Alunos aprovados</h2>
          <p>
            Nomes, cursos e fotos de alunos aprovados são exibidos a partir de
            publicações da escola. Se você aparece e quer ser removido, fale com
            a gente e atendemos o pedido.
          </p>

          <h2 className={h2}>Seus direitos</h2>
          <p>
            Você pode pedir acesso, correção ou exclusão dos seus dados a
            qualquer momento, pelo WhatsApp ou e-mail da escola, conforme a Lei
            13.709/2018 (LGPD).
          </p>

          <h2 className={h2}>Cookies</h2>
          <p>
            Usamos apenas cookies essenciais, como o de sessão do login. Não há
            rastreadores de publicidade. Conteúdos de terceiros (Google Maps e
            Instagram) podem definir cookies próprios e, por isso, só são
            carregados com a sua permissão. Sua escolha fica guardada no seu
            navegador e pode ser alterada a qualquer momento em “Preferências de
            cookies”, no rodapé do site.
          </p>

          <h2 className={h2}>Estatísticas de visita</h2>
          <p>
            Para saber quais páginas são mais acessadas, usamos o Vercel Web
            Analytics. Ele não usa cookies, não cria perfil de quem visita e não
            permite identificar você: registra apenas dados agregados, como
            página visitada, tipo de aparelho e país.
          </p>
        </div>
      </Section>
    </>
  );
}
