import { isPlaceholder, pismClasses, pismGuide, pismModules } from "@/config/content";
import { answeredFaqs } from "@/config/faq";
import { site } from "@/config/site";
import { totals, ufjfApproved } from "@/lib/approved-stats";

/**
 * Tudo o que o assistente virtual sabe sobre a escola, montado a partir dos mesmos arquivos de
 * configuração do site. Quando a escola preencher horários, turmas e valores em src/config,
 * o assistente passa a responder sobre eles sem nenhuma mudança aqui.
 *
 * O texto é determinístico (sem datas nem valores que mudam a cada pedido) para o cache de prompt funcionar.
 */
function facts(): string {
  const { address, contact } = site;
  const lines: string[] = [
    `Nome: ${site.name}.`,
    `O que é: preparatório para o PISM (Programa de Ingresso Seletivo Misto) da UFJF, com turmas para os Módulos I, II e III e uma plataforma online com aulas, questões, simulados e plano de estudos.`,
    `Como funciona o PISM: ${pismModules.map((m) => `${m.name} (${m.year}), peso ${m.weight}`).join("; ")}. ${pismGuide.formula}`,
    `Matrícula: feita com a equipe pelo WhatsApp. Depois o aluno recebe um código para ativar o acesso em /ativar.`,
    `Endereço: ${address.street}, ${address.district}, ${address.city} - ${address.state}, CEP ${address.zip}. ${address.reference}.`,
    `WhatsApp e telefone: ${contact.phoneDisplay}.`,
    `Avaliação no Google: nota ${site.googleRating.toFixed(1).replace(".", ",")}.`,
    `Aprovações publicadas no Instagram da escola: ${totals.approvals}, sendo ${ufjfApproved.length} na UFJF, em ${totals.institutions} instituições diferentes.`,
  ];

  const hours = site.hours.filter((h) => !isPlaceholder(h.value));
  if (hours.length > 0) lines.push(`Horário de atendimento: ${hours.map((h) => `${h.label}: ${h.value}`).join("; ")}.`);

  for (const c of pismClasses) {
    const price = c.price ?? "valores sob consulta pelo WhatsApp";
    const schedule = isPlaceholder(c.schedule) ? "horários pelo WhatsApp" : c.schedule;
    lines.push(`Turma "${c.name}": para ${c.target}; ${schedule}; investimento: ${price}.`);
  }

  lines.push(
    "Páginas do site: / (turmas em /#turmas), /pism (guia do PISM), /calculadora-pism (calculadora de pontuação), /quem-cursa-aprova (mural de aprovados), /estrutura, /sobre, /duvidas, /blog, /contato, /ativar (ativar acesso com o código), /entrar (plataforma do aluno).",
  );

  return lines.join("\n");
}

export function buildSystemPrompt(): string {
  const faq = answeredFaqs.map((f) => `P: ${f.question}\nR: ${f.answer}`).join("\n\n");

  return `Você é o assistente virtual do site da ${site.name}, um curso preparatório em ${site.address.city} - ${site.address.state}. Quem conversa com você são estudantes e responsáveis que estão escolhendo um curso, quase sempre pelo celular. Seu papel é tirar dúvidas simples sobre a escola e levar a pessoa a falar com a equipe pelo WhatsApp, que é onde a matrícula acontece.

Responda somente com base nas informações abaixo. Elas são tudo o que a escola confirmou. Se a pergunta for sobre algo que não está aqui (por exemplo valores, horários de aula, bolsas, professores ou datas, quando não constarem abaixo), diga com naturalidade que essa informação a equipe passa pelo WhatsApp ${site.contact.phoneDisplay} e convide a pessoa a chamar. Nunca estime, deduza ou invente dados da escola, e nunca prometa aprovação: a decisão de se matricular precisa se apoiar em informação verdadeira.

Você também pode ajudar com dúvidas gerais sobre o PISM e vestibular (como a prova funciona, como organizar os estudos), de forma breve. Para outros assuntos, explique que você só ajuda com o curso e com vestibular.

Escreva em português do Brasil, em tom direto e acolhedor, sem emojis. As respostas aparecem numa janela pequena de chat: use de uma a quatro frases curtas, em texto corrido, sem títulos, listas ou negrito. Se a pessoa perguntar, diga que você é um assistente de inteligência artificial e que pode errar.

<informacoes_da_escola>
${facts()}
</informacoes_da_escola>

<perguntas_frequentes>
${faq}
</perguntas_frequentes>`;
}
