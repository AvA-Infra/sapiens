# Guia de marca: SAPIENS Biomédicas

## Conceito
Cursinho de alto desempenho para Medicina e carreiras da saúde, em Campos dos Goytacazes. O site é **branco, preciso e tecnológico**: muito respiro, títulos enormes, azul-marinho nos títulos e em poucas faixas de impacto, azul elétrico só onde há ação. Referência de acabamento: Stripe, Linear, Vercel.

Redesenho de dezembro de 2026 (branch `redesign`). Substitui as regras de novembro de 2026 ("linhas no lugar de cartões", "sem contadores", "uma única faixa escura"), que deixaram de valer.

## Cores
Tokens em `src/app/globals.css` (`:root` e `.dark`). Nada de cor solta nos componentes.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `paper` | #ffffff | #060d24 | Fundo principal |
| `sky-50` | #f5f8fd | #0a1531 | Faixas alternadas (`Section tone="soft"`) |
| `surface` | #ffffff | #0c1838 | Cartões |
| `navy-900` | #0a1a3f | #f3f7ff | Títulos e texto forte (inverte no escuro) |
| `ink` / `ink-soft` | #0c1838 / #4a5878 | #e4ebfa / #a1b2d4 | Texto de leitura e secundário |
| `accent` | #1458e6 | #2563ff | Botão principal (texto branco, AA) |
| `sky-600` | #1458e6 | #7aadff | Links, rótulos, números de destaque |
| `sky-500` | #2f7bff | #5a95ff | Ícones, barras |
| `sky-400` | #22d3ee | #22d3ee | Ciano da logo: brilho pontual, foco |
| `line` / `line-strong` | #e2e8f2 / #c3cee0 | #1b2b52 / #2c4072 | Bordas de cartão / de campo |
| `deep` | #0a1a3f | #0b1a42 | Faixas azul-marinho |

- **Ritmo das seções:** alterne `light` (branco) e `soft` (cinza-azulado). Azul-marinho cheio (`tone="deep"`) só em três lugares: faixa de números da home, CTA final (agendar visita) e rodapé.
- Dentro de `.tone-deep` os tokens de texto, borda e superfície ficam claros sozinhos: os mesmos componentes funcionam sobre o azul-marinho.
- **Tema claro é o padrão.** O escuro é opção do botão sol/lua (salvo em `localStorage`, chave `sapiens-theme`), aplicado por um script no `<head>` antes da primeira pintura.
- Sem gradiente roxo, sem emoji como ícone. Ícones: `lucide-react`, traço fino.

## Tipografia
- **Títulos:** Barlow Condensed 600/700/800 (`text-display` no hero e cabeçalhos de página, `text-title` nas seções). Caixa normal, entrelinha curta.
- **Texto:** Figtree, 17 px, entrelinha 1,6. `text-lead` para o parágrafo de apoio.
- **Rótulos técnicos:** Geist Mono em caixa alta (`text-eyebrow`, com ponto azul via `<Eyebrow>`), anos, faculdades, contadores.
- Tudo via `next/font` (`--font-display-face`, `--font-body`, `--font-mono-face`), só os pesos usados.

## Superfícies e profundidade
- **Cartão padrão:** classe `.card` (fundo `surface`, borda 1 px `line`, raio `--radius-card` 18 px, sombra difusa tingida de azul-marinho).
- **Spotlight:** `.spotlight` no cartão; o brilho segue o cursor (posição em `--mx/--my`, posta por `SiteEffects`). Só com mouse.
- **Hover:** `.lift` sobe 3 px e aumenta a sombra.
- **Fundo:** `.bg-grid` (grid fino que some nas bordas) no hero e nos cabeçalhos de página; `.glow` (degradê azul, sem `filter: blur`) atrás do feed de aprovados. Nada pesado.
- **Raios:** `rounded-card` (cartões) e `rounded-control` (botões, campos, chips). Não usar valores soltos.

## Componentes base
- `Section` (tom, ritmo vertical `py-section`, `container-site`), `SectionHeader`, `Eyebrow`, `SectionTitle`, `ArrowLink`.
- `PageHeader`: trilha (breadcrumb visível + JSON-LD), rótulo, título grande, apoio e ações. **Toda página interna usa.**
- `Button`: `primary` (azul elétrico), `secondary` (contorno), `ghost`, `navy`, `accent` (ciano), `whatsapp`.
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
