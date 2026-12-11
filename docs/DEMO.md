# Demonstração do Aprovação PISM

Os dados de demonstração ficam **no banco de produção**, todos marcados com `is_demo = true`, e saem
com um comando depois da reunião.

```bash
npm run demo:seed    # cria (ou recria do zero) a demonstração
npm run demo:reset   # apaga tudo o que é de demonstração, inclusive as contas
```

Os dois leem `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` do `.env.local`.

**Senhas e token não ficam aqui.** O `demo:seed` grava em `docs/DEMO-ACESSOS.local.md`, que está no
`.gitignore`. Rodar o seed de novo mantém as senhas e gera um token novo.

## O que é criado

| Item | Detalhe |
| --- | --- |
| Turma | "Demonstração", módulos 1, 2 e 3 |
| Contas | aluna (Júlia), professor (Física e Matemática), administração; 4 colegas fictícios só para o ranking (sem acesso) |
| Aulas | 3 publicadas com os vídeos de `public/videos` (mitose, pêndulo, Terra), 1 rascunho, 1 gravação de live |
| Banco de questões | 30 questões de exemplo (28 objetivas, 2 discursivas), com fórmulas |
| Simulados | "Simulado PISM 1 · semana 1" **aberto agora** (5 questões exclusivas; um colega já entregou e a discursiva dele espera correção do professor) e "Simulado de diagnóstico" **encerrado e corrigido**, com ranking |
| Lives | 1 **acontecendo agora**, 2 próximas, 1 passada com gravação |
| Agenda | aula presencial, plantão, prazo fictício do PISM, reunião com responsáveis |
| Avisos e notificações | 2 avisos (1 fixado), 3 notificações da aluna |
| Histórico da aluna | 3 semanas de questões resolvidas, aula concluída, aula pela metade, anotação, dúvidas (1 respondida, 1 esperando) |
| Token | matrícula "Visitante da Demonstração" aguardando ativação, com token de uso único |

As disciplinas (12) não são de demonstração: são o catálogo do PISM e ficam.

## Antes da reunião

1. Rode `npm run demo:seed` **no dia** (a live "agora" começa 10 minutos antes do seed e dura 90 min; o simulado aberto fecha em 7 dias).
2. Em `/painel/lives`, abra "Plantão de Física: cinemática" e cole um link real do Zoom (ou de um vídeo do YouTube), senão a sala mostra "link ainda não publicado".
3. Defina a data da prova em `/painel/configuracoes` (a contagem regressiva usa esse valor).
4. Teste o login das três contas. Cada conta funciona em **um aparelho por vez**: use janelas anônimas diferentes para aluna, professor e admin.

## Roteiro sugerido (5 minutos)

1. **Site público** (30 s): home, guia do PISM, calculadora de nota com pesos 2/3/5. Não há mais pagamento online: o botão é o WhatsApp.
2. **Venda e ativação** (60 s): como admin, `/painel/alunos/novo`. Cadastrar gera o token na hora, com o botão "Enviar pelo WhatsApp". Em outra janela, `/ativar` com o token da demonstração, criação da conta, aceite dos termos e plano de estudos.
3. **Área da aluna** (2 min), entrando com a conta da aluna:
   - Início com a sequência de estudo, "continuar assistindo" e a faixa vermelha "ao vivo agora".
   - Uma aula com a marca d'água (e-mail), a velocidade, as anotações e as dúvidas.
   - O banco de questões, respondendo uma e mostrando a resolução com fórmula. Depois, o caderno de erros.
   - O simulado aberto (cronômetro, salva sozinho) e o resultado do simulado encerrado (ranking e comentário do professor na discursiva).
   - A agenda: mês, semana, lista, "adicionar ao Google".
   - O desempenho: acerto por disciplina e a projeção da nota no PISM.
4. **Professor** (60 s): `/painel/correcoes`, corrigir uma discursiva; `/painel/duvidas`, responder (a aluna recebe a notificação); agendar uma live.
5. **Gestão** (30 s): relatórios (inativos, vencendo, mensagem pronta para os responsáveis), um dispositivo por conta, auditoria.

## Depois da reunião

```bash
npm run demo:reset
```

Confere: `select count(*) from profiles where is_demo;` deve dar 0.

Tudo o que as contas demo criarem pelo painel (alunos, turmas, aulas, questões, lives, avisos) também
leva `is_demo` e sai no reset.
