# Aprovação PISM: plano da plataforma

Branch: `pism` (criada da `main` em 11/12/2026, depois do merge do PR #3).
Objetivo imediato: demonstração completa na reunião de segunda-feira (14/12/2026), num **deploy de preview** da Vercel.

## 0. Estado de partida

| Item | Estado |
|---|---|
| PR #3 (`merge/design-novo`) | Merge feito na `main` em 11/12/2026. Branch apagada. |
| `supabase/migrations/0003_escola.sql` | **Aplicada** no banco de produção em 11/12/2026 (com backup antes). |
| `supabase/seed-escola-producao.sql` | **Aplicado** em produção: cursos e aulas despublicados, planos inativos. |
| Checkout e pagamento | Eram simulados (sem gateway real). Saem do site; ficam no histórico do git. |
| Banco da demonstração | **Banco de produção** (decisão do dono). Backup completo antes de cada migração, em `C:\backups\sapiens`. Todo dado de demo leva `is_demo = true` e sai com `npm run demo:reset`. |

### O que se aproveita da migração 0003

- **Aproveitado (como ideia, em tabelas novas):** exercícios com gabarito escondido por privilégio de coluna e correção numa função no servidor; matrícula com validade (`expires_at`); aulas grátis.
- **Descartado:** `plans`, `payments`, `orders`, `products` (pagamento). Continuam no banco só enquanto o site antigo estiver no ar; `0006_limpeza_pos_pism.sql` remove tudo isso **no dia da troca** (não roda antes).
- As tabelas antigas de curso (`courses`, `modules`, `lessons`, `enrollments`...) ficam intocadas para o site no ar continuar funcionando. O PISM usa tabelas novas, em português, sem colisão de nomes.

## 1. Modelagem (migração `0004_pism.sql`, idempotente)

Tudo com RLS. Papéis: `aluno`, `professor`, `admin` (enum `app_role` que já existe).

**Configuração e estrutura**
- `pism_config` (linha única): data e rótulo da próxima prova, máximos da calculadora por módulo, limite de trocas de dispositivo por semana, validade do token em dias.
- `turmas` (PISM I, II, III, Revisão, Demonstração; `modulos int[]` diz quais módulos a turma enxerga), `turma_professores`.
- `disciplinas`, `professor_disciplinas` (o que cada professor pode editar).

**Acesso por token**
- `acessos`: o aluno cadastrado pelo admin (nome, WhatsApp, e-mail, turma, início, vencimento, responsável, status, aceite dos termos). Vira o vínculo entre a conta (`user_id`) e a turma.
- `tokens_ativacao`: só o **hash SHA-256** do token, validade, usado/revogado.
- `sessoes`: um registro por login (id da sessão do JWT, dispositivo, IP aproximado, último acesso, encerramento). `profiles.sessao_ativa` guarda a única sessão válida.

**Conteúdo**
- `assuntos` (disciplina + módulo), `aulas` (provedor de vídeo + referência, duração, publicada, vínculo com a live que a gerou), `aula_materiais`, `aula_progresso`, `aula_anotacoes`, `aula_duvidas`.
- `lives` + `live_turmas`.
- `questoes` (gabarito e resolução **sem privilégio de leitura** para o navegador), `questao_respostas`, `questao_favoritas`.
- `simulados`, `simulado_turmas`, `simulado_questoes`, `simulado_tentativas`, `simulado_respostas`.
- `plano_perfil` (onboarding), `plano_tarefas`.
- `eventos` (agenda), `avisos`, `notificacoes`, `push_inscricoes`, `auditoria`.

**Funções no servidor (SECURITY DEFINER)**
- `pism_estado_sessao()`: papel, sessão ativa e validade do acesso numa consulta só (usada pelo proxy em toda requisição).
- `pism_registrar_login()`, `pism_confirmar_troca()`: sessão única e limite de trocas.
- `pism_responder_questao()`: corrige no servidor e só então devolve gabarito e resolução.
- `pism_iniciar_simulado()`, `pism_salvar_resposta()`, `pism_enviar_simulado()`, `pism_corrigir_discursiva()`, `pism_resultado_simulado()`.

## 2. Rotas

**Site público**: `/`, `/pism` (guia), `/calculadora-pism`, `/quem-cursa-aprova` (filtro UFJF), `/duvidas`, `/contato`, `/sobre`, `/blog`, `/termos`, `/privacidade`, `/ativar`, `/entrar`, `/esqueci-senha`, `/nova-senha`.
Saem: `/matricula`, `/checkout`, `/demo`, `/biomedicas`, `/exatas`, `/humanas`, `/cursos`, `/planos`, `/cadastrar` (redirecionam para a home ou para o WhatsApp).

**Área do aluno** (`/aluno`): início, `aulas`, `aulas/[id]`, `lives`, `lives/[id]`, `questoes`, `questoes/caderno-de-erros`, `simulados`, `simulados/[id]` (modo prova), `simulados/[id]/resultado`, `plano`, `plano/comecar` (onboarding), `agenda`, `avisos`, `desempenho`, `calculadora`, `perfil`, `notificacoes`, `acesso-vencido`.

**Painel** (`/painel`, professor e admin; o menu muda pelo papel):
- Professor e admin: `aulas`, `questoes`, `simulados`, `correcoes`, `lives`, `agenda`, `duvidas`, `desempenho`.
- Só admin: `alunos`, `alunos/[id]`, `turmas`, `professores`, `avisos`, `relatorios`, `configuracoes`, `auditoria`.

## 3. Segurança

- **Proxy** (`src/proxy.ts`), em toda rota logada: valida o JWT; compara a sessão do JWT com `profiles.sessao_ativa` (sessão de outro aparelho é derrubada com "Sua conta foi acessada em outro dispositivo"); acesso vencido vai para `/aluno/acesso-vencido`; aluno não entra no painel.
- **RLS** em todas as tabelas novas: aluno só vê conteúdo dos módulos das turmas dele, com acesso ativo e dentro da validade; professor só edita as próprias disciplinas e turmas; admin vê tudo. As páginas do painel conferem o papel no servidor (`requireRole`).
- **Rate limit** (Upstash, já configurado): ativação de token (5 a cada 15 min por IP), login, envio de dúvidas.
- **Token**: `PISM-XXXX-XXXX` com alfabeto sem letras ambíguas, uso único, validade configurável, guardado só como hash.
- **LGPD**: termos e privacidade atualizados (com aviso de revisão jurídica), aceite registrado na ativação, campos do responsável.

## 4. Telas e prioridades

**P0, tem que funcionar na segunda (demo de ponta a ponta)**
1. Marca centralizada (`src/config/brand.ts`), logo provisório, site público do PISM, `/pism`, calculadora.
2. Ativação por token, login com bloqueio de 2º dispositivo, acesso vencido.
3. Área do aluno: início, videoaulas (player com progresso, velocidade, concluída, materiais, anotações, dúvidas, marca d'água), lives, agenda, banco de questões, simulado com resultado, plano de estudos.
4. Painel: alunos e tokens (com WhatsApp), correção de discursivas, criar live, aula, questão, simulado e evento; configurações.
5. Dados de demonstração + `npm run demo:seed` / `npm run demo:reset` + `docs/DEMO.md`.
6. Deploy de preview.

**P1, se der tempo antes de segunda**
- Relatórios (inativos, vencendo em 30 dias, engajamento), relatório para os responsáveis, auditoria na tela, estatísticas por assunto no painel.

**P2, depois da reunião**
- Importação em massa (planilha) de alunos e questões, notificações push e e-mail, arrastar e soltar no calendário e na ordem das aulas, Zoom embutido com credenciais reais, IA no plano de estudos.

## 5. Decisões técnicas

- **Vídeo**: `src/lib/video` com provedores `youtube`, `bunny`, `panda` e `arquivo` (MP4). A demo usa MP4 de acervo aberto que já está em `/public/videos`.
- **Zoom**: Meeting SDK (Component View) carregado do CDN da Zoom só quando `ZOOM_SDK_KEY` e `ZOOM_SDK_SECRET` existem; a assinatura é gerada em `/api/zoom/assinatura`. Sem credenciais, botão "Entrar no Zoom".
- **Sessão única**: o recurso nativo do Supabase ("Single session per user") só existe no plano Pro e derruba as outras sessões sem perguntar. Por isso a sessão única é nossa: tabela `sessoes` + `profiles.sessao_ativa` + proxy. Se o projeto for para o Pro, dá para ligar os dois.
- **Plano de estudos**: gerador em `src/lib/plano/gerar.ts`, uma função pura (perfil + desempenho → tarefas), pronta para ser trocada por IA.
- **Fórmulas**: KaTeX, renderizado no servidor.
- **Gráficos**: SVG próprio, sem biblioteca.
- **PWA**: manifesto "Aprovação PISM", ícones gerados, service worker mínimo (preparado para push).
