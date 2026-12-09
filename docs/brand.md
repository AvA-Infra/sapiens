# Guia de marca: SAPIENS Biomédicas

## Conceito
Cursinho de alto desempenho para Medicina e carreiras da saúde, em Campos dos Goytacazes. O site deve parecer de uma **empresa grande e séria**: base branca, tinta marinho, azul só em ações, tipografia firme, layout em grid de 12 colunas com títulos à esquerda. Nada que lembre "site gerado por IA": sem texto em degradê, brilho neon, blobs, glassmorphism, emoji como ícone ou um selo em cima de cada título.

Revisão de dezembro de 2026 (branch `redesign`): nova paleta, fontes Schibsted Grotesk + Hanken Grotesk, navbar em "barra de ferramentas".

## Cores
Tokens em `src/app/globals.css` (`:root` e `.dark`). Nada de cor solta nos componentes e nada das cores padrão do Tailwind (blue, indigo, sky) nem roxo.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `paper` | #ffffff | #0a1626 | Fundo principal |
| `soft` | #f5f7fa | #0d1a2d | Superfície alternada (`Section tone="soft"`) |
| `surface` | #ffffff | #0f1e33 | Cartões |
| `line` / `line-strong` | #e4e9f0 / #c3ccd8 | #1c2f49 / #2c4466 | Bordas de cartão / de campo |
| `ink` / `ink-soft` | #0f1b2d / #5a6a7e | #e6ecf4 / #9aabc0 | Texto principal e secundário |
| `navy-900` | #0b2545 | #f4f7fb | Títulos e texto forte (inverte no escuro) |
| `deep` | #0b2545 | #0b2545 | Marinho da marca: rodapé e 1 ou 2 faixas de impacto |
| `primary` / `primary-hover` | #1f4fbf / #183e99 | #2f62d6 / #3a6ee0 | Botões, item ativo (texto branco) |
| `brand` | #1f4fbf | #8db2f5 | Azul como texto: links e rótulos |
| `highlight` | #3e9be0 | #5bb0ee | Detalhes: ícones, barras, sublinhados, números grandes |
| `tint` | #eaf0fb | #132845 | Fundo suave de chips e ícones |

**Contraste AA (claro):** tinta/branco 17,3 · secundário/branco 5,5 (5,2 sobre `soft`) · branco/primário 7,2 (hover 9,6) · `brand`/branco 7,2. **`highlight` sobre branco dá 3,0: nunca como texto pequeno em fundo claro.** Sobre o marinho passa (5,1).

- **Ritmo das seções:** alterne `light` (branco) e `soft` (cinza-azulado). Azul-marinho cheio (`tone="deep"`) só em três lugares: faixa de números da home, CTA final (agendar visita) e rodapé.
- Dentro de `.tone-deep` os tokens de texto, borda e superfície ficam claros sozinhos: os mesmos componentes funcionam sobre o azul-marinho.
- **Tema claro é o padrão.** O escuro é opção do botão sol/lua (salvo em `localStorage`, chave `sapiens-theme`), aplicado por um script no `<head>` antes da primeira pintura.
- Sem gradiente roxo, sem emoji como ícone. Ícones: `lucide-react`, traço fino.

## Tipografia
- **Títulos:** Schibsted Grotesk 600/700/800, tracking negativo (-0,02 a -0,035em). `text-display` (hero e cabeçalhos de página) e `text-title` (seções).
- **Texto:** Hanken Grotesk 400/500/600, 17 px, entrelinha 1,6. `text-lead` para o parágrafo de apoio.
- **Números de destaque** (181, 124, 42, anos): algarismos tabulares (utilitário `num`; `font-mono` também aplica, por compatibilidade, e usa a fonte de texto).
- **Rótulo** (`<Eyebrow>`): texto pequeno em caixa alta, sem bolinha nem pílula, e só em poucas seções.
- Tudo via `next/font` (`--font-display-face`, `--font-body`, `--font-mono-face`), só os pesos usados.

## Superfícies e profundidade
- **Cartão padrão:** classe `.card` (fundo `surface`, borda 1 px `line`, raio 12 px, sombra seca e curta).
- **Hover:** `.lift` sobe 3 px e aumenta a sombra.
- **Fundo:** `.bg-grid` (grid fino e apagado) só no hero. Sem glow, sem brilho que segue o mouse.
- **Raios:** 12 px em cartões e campos (`rounded-card`, `rounded-control`); 999 px (`rounded-full`) só em botões e na navbar.

## Componentes base
- `Section` (tom, ritmo vertical `py-section`, `container-site`), `SectionHeader`, `Eyebrow`, `SectionTitle`, `ArrowLink`.
- `PageHeader`: trilha (breadcrumb visível + JSON-LD), rótulo, título grande, apoio e ações. **Toda página interna usa.**
- `Button`: `primary` (azul primário), `secondary` (contorno), `ghost`, `navy`, `accent` (fundo azul claro), `whatsapp`. Todos em pílula.
- `Counter` (conta ao entrar na tela), `Marquee` (CSS puro), `ApprovedTile`, `TeacherCard`, `Testimonials` (aceita vídeo), `SpaceGallery` (next/image com desfoque), `FaqList`.
- `Pending`: aviso `[PREENCHER]` para conteúdo que a escola ainda vai mandar. Nunca inventar dados.

## Movimento
- **Entrada ao rolar:** atributo `data-reveal` (+ `style={{ "--i": n }}` para escalonar). `SiteEffects` adiciona `.is-in`; o CSS faz fade + subida. Sem JavaScript, nada fica escondido.
- **Hero e cabeçalhos:** `.rise` em CSS puro; títulos grandes usam `.rise-text` (só sobem, sem começar invisíveis, para não atrasar o LCP).
- **Rolagem suave (Lenis):** só em desktop com mouse, fora de "reduzir movimento" e de aparelho fraco.
- **Aparelho fraco:** o script do `<head>` põe `.lite` no `<html>` (pouca memória, poucos núcleos ou economia de dados) e os efeitos pesados desligam.
- **framer-motion** só onde vale o peso: mural de aprovados (transição entre filtros) e planos. Cabeçalho, feed, FAQ e agendamento animam com CSS.
- Tudo respeita `prefers-reduced-motion`. O feed do hero tem botão de pausa.

## Logo
- Arquivo: `public/marca/cerebro-2x.png` (cérebro, fundo transparente). Fonte original: `public/marca/logo-sapiens-biomedicas.png`.
- Componentes: `LogoMark` (só o cérebro) e `Logo` (cérebro + "SAPIENS / Curso de Biomédicas").
- Largura mínima: cérebro 32 px; logo completa 150 px.

## Navegação
- **Antes do login:** barra fixa; no topo é quase opaca, ao rolar encolhe e ganha desfoque e fio. Um pill desliza até o link ativo e acompanha o mouse. Abaixo de 1280 px vira menu em tela cheia.
- **Depois do login** (`/aluno`, `/admin`): sidebar fixa, herda os mesmos tokens.

## SEO
- `pageMetadata()` em `src/lib/seo.ts`: título, descrição, canônico e prévia de compartilhamento por página.
- Imagem de compartilhamento gerada no build com `next/og` (`src/app/opengraph-image.tsx`, e uma por artigo do blog).
- Dados estruturados (`src/components/JsonLd.tsx`): `EducationalOrganization` + `LocalBusiness`, dentro do `ShoppingCenter` Shopping Avenida 28.
- Enquanto `NEXT_PUBLIC_SITE_URL` não for definido, o site inteiro fica com `noindex` (veja `src/config/site.ts`).

## Tom de voz
Direto, humano e específico: Medicina, nota de corte, redação, simulado, aprovação. Sem "soluções inovadoras".
- Sim: "A vaga na área da saúde começa em Campos."
- Nunca prometer aprovação nem usar resultados que a escola não possa comprovar. Números vêm das publicações reais.
- A comunidade LGBTQ+ é acolhida de forma natural e discreta (seção Sobre).
- Português do Brasil.
- O que mais ajuda daqui em diante é **foto real**: fachada, salas, professores e alunos aprovados.

## Navbar ("barra de ferramentas")
`src/components/layout/Header.tsx`. Cada página é uma ferramenta (ícone lucide + rótulo pequeno), como no editor de fotos do celular.
- **Desktop (>= 1024px):** logo à esquerda, pílula centralizada, Área do aluno + WhatsApp à direita. Item ativo levanta 4px sobre o indicador azul, que desliza com mola (CSS `--ease-spring`, sem biblioteca). Depois de 80px de rolagem: rótulos recolhem (dica no hover/foco, Esc esconde), logo vira só o símbolo, sombra aumenta.
- **Celular/tablet:** header fino (logo, Área do aluno, WhatsApp) e a barra fixa embaixo (dock), com rolagem lateral e área segura do iPhone. A altura do dock fica em `--dock`: botão flutuante, aviso de cookies e assistente usam `bottom: calc(var(--dock) + ...)`.
- `aria-current` no item ativo, foco visível, "reduzir movimento" vira troca de estado. O espaço da barra no topo é constante: encolher não move o conteúdo.
