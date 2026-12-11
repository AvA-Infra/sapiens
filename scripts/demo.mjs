#!/usr/bin/env node
/**
 * Dados de demonstração do Aprovação PISM.
 *
 *   npm run demo:seed    cria (ou recria) turma, contas, conteúdo, simulados, lives e agenda de exemplo
 *   npm run demo:reset   apaga TUDO que é de demonstração (is_demo = true) e as contas demo
 *
 * Usa SUPABASE_SERVICE_ROLE_KEY e NEXT_PUBLIC_SUPABASE_URL do .env.local. As senhas das contas e o
 * token de demonstração vão para docs/DEMO-ACESSOS.local.md (fora do git). As disciplinas não são
 * de demonstração: ficam (são o catálogo real do PISM).
 */
import { createHash, randomBytes, randomInt } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (rode com --env-file=.env.local).");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const SECRETS = "docs/DEMO-ACESSOS.local.md";
const DOMAIN = "demo.aprovacaopism.example";

const must = (label) => ({ data, error }) => {
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
};
const DAY = 86_400_000;
const iso = (ms) => new Date(ms).toISOString();
const today = () => new Date().toISOString().slice(0, 10);

/* ------------------------------------------------------------------ reset */

async function reset() {
  const { data: users } = await db.from("profiles").select("id").eq("is_demo", true);
  // Ordem importa: simulados antes das questões (FK restrict), matrículas antes das turmas.
  for (const t of ["simulados", "lives", "eventos", "avisos", "aula_duvidas", "aulas", "questoes", "assuntos", "acessos", "turmas"]) {
    must(`apagar ${t}`)(await db.from(t).delete().eq("is_demo", true));
  }
  for (const u of users ?? []) {
    const { error } = await db.auth.admin.deleteUser(u.id);
    if (error && !/not found/i.test(error.message)) throw new Error(`apagar usuário: ${error.message}`);
  }
  console.log(`Demonstração apagada (${users?.length ?? 0} contas).`);
}

/* ------------------------------------------------------------------ catálogo */

const DISCIPLINAS = [
  ["Língua Portuguesa", "portugues", "#1f4fbf"],
  ["Literatura", "literatura", "#7c3aed"],
  ["Redação", "redacao", "#db2777"],
  ["Matemática", "matematica", "#0f766e"],
  ["Física", "fisica", "#c2410c"],
  ["Química", "quimica", "#0369a1"],
  ["Biologia", "biologia", "#15803d"],
  ["História", "historia", "#a16207"],
  ["Geografia", "geografia", "#4d7c0f"],
  ["Filosofia", "filosofia", "#6d28d9"],
  ["Sociologia", "sociologia", "#be123c"],
  ["Língua Estrangeira", "lingua-estrangeira", "#475569"],
];

async function ensureDisciplinas() {
  const rows = DISCIPLINAS.map(([nome, slug, cor], ordem) => ({ nome, slug, cor, ordem }));
  must("disciplinas")(await db.from("disciplinas").upsert(rows, { onConflict: "slug", ignoreDuplicates: true }));
  const data = must("ler disciplinas")(await db.from("disciplinas").select("id, slug"));
  return Object.fromEntries(data.map((d) => [d.slug, d.id]));
}

/* ------------------------------------------------------------------ contas */

function loadSecrets() {
  if (!existsSync(SECRETS)) return {};
  const out = {};
  for (const m of readFileSync(SECRETS, "utf8").matchAll(/^- (\S+@\S+) · senha: `([^`]+)`/gm)) out[m[1]] = m[2];
  return out;
}
const newPassword = () => `Demo-${randomBytes(5).toString("base64url")}7`;

async function createUser(email, nome, role, senha, extra = {}) {
  const { data, error } = await db.auth.admin.createUser({ email, password: senha, email_confirm: true, user_metadata: { nome } });
  if (error) throw new Error(`conta ${email}: ${error.message}`);
  must(`perfil ${email}`)(await db.from("profiles").update({ nome, role, is_demo: true, ...extra }).eq("id", data.user.id));
  return data.user.id;
}

/* ------------------------------------------------------------------ questões de exemplo */

// [disciplina, módulo, dificuldade, assunto, enunciado, alternativas | null (discursiva), gabarito, resolução]
const Q = [
  ["matematica", 1, 1, "Funções", "Se $f(x) = 2x + 3$, qual é o valor de $f(4)$?", ["8", "11", "14", "5", "7"], "b", "$f(4) = 2 \\cdot 4 + 3 = 11$."],
  ["matematica", 1, 2, "Funções", "Qual é a raiz da função $g(x) = 3x - 12$?", ["$x = -4$", "$x = 3$", "$x = 4$", "$x = 12$", "$x = 36$"], "c", "$3x - 12 = 0 \\Rightarrow x = 4$."],
  ["matematica", 1, 2, "Funções", "O vértice da parábola $y = x^2 - 6x + 5$ tem abscissa:", ["$-3$", "$3$", "$5$", "$6$", "$1$"], "b", "$x_v = -\\dfrac{b}{2a} = \\dfrac{6}{2} = 3$."],
  ["matematica", 2, 2, "Progressões", "Numa PA, $a_1 = 5$ e $r = 4$. Quanto vale $a_{10}$?", ["41", "45", "36", "40", "49"], "a", "$a_{10} = a_1 + 9r = 5 + 36 = 41$."],
  ["matematica", 2, 3, "Progressões", "A soma dos 6 primeiros termos da PG $(2, 6, 18, \\dots)$ é:", ["728", "486", "1458", "364", "242"], "a", "$S_6 = 2 \\cdot \\dfrac{3^6 - 1}{3 - 1} = 3^6 - 1 = 728$."],
  ["fisica", 1, 1, "Cinemática", "Um carro percorre 150 km em 2 h. Sua velocidade média é:", ["60 km/h", "75 km/h", "150 km/h", "300 km/h", "50 km/h"], "b", "$v_m = \\dfrac{\\Delta s}{\\Delta t} = \\dfrac{150}{2} = 75$ km/h."],
  ["fisica", 1, 2, "Cinemática", "Um corpo parte do repouso com aceleração de $2\\,\\text{m/s}^2$. Após 5 s, sua velocidade é:", ["2 m/s", "5 m/s", "7 m/s", "10 m/s", "25 m/s"], "d", "$v = v_0 + at = 0 + 2 \\cdot 5 = 10$ m/s."],
  ["fisica", 2, 2, "Oscilações", "O período de um pêndulo simples depende:", ["da massa do pêndulo", "da amplitude, para grandes ângulos apenas", "do comprimento do fio e da gravidade local", "da cor do fio", "da temperatura do ar, somente"], "c", "Para pequenas oscilações, $T = 2\\pi\\sqrt{L/g}$: depende de $L$ e $g$, não da massa."],
  ["fisica", 2, 3, "Oscilações", "Se o comprimento de um pêndulo for multiplicado por 4, seu período fica:", ["multiplicado por 4", "multiplicado por 2", "dividido por 2", "igual", "multiplicado por 16"], "b", "$T \\propto \\sqrt{L}$, então $\\sqrt{4} = 2$."],
  ["quimica", 1, 1, "Atomística", "O número de prótons de um átomo é chamado de:", ["número de massa", "número atômico", "número de nêutrons", "massa molar", "valência"], "b", "O número atômico $Z$ é a quantidade de prótons no núcleo."],
  ["quimica", 1, 2, "Atomística", "Um átomo com $Z = 11$ e $A = 23$ possui quantos nêutrons?", ["11", "12", "23", "34", "10"], "b", "$n = A - Z = 23 - 11 = 12$."],
  ["quimica", 2, 2, "Estequiometria", "Quantos mols há em 36 g de água ($M = 18$ g/mol)?", ["0,5", "1", "2", "18", "36"], "c", "$n = \\dfrac{m}{M} = \\dfrac{36}{18} = 2$ mol."],
  ["biologia", 1, 1, "Divisão celular", "Na mitose, uma célula-mãe origina:", ["4 células haploides", "2 células idênticas à mãe", "2 células haploides", "1 célula diploide", "4 células diploides"], "b", "A mitose produz duas células-filhas geneticamente idênticas à célula-mãe."],
  ["biologia", 1, 2, "Divisão celular", "Em que fase da mitose os cromossomos se alinham no plano equatorial?", ["Prófase", "Metáfase", "Anáfase", "Telófase", "Intérfase"], "b", "Na metáfase os cromossomos, bem condensados, ficam alinhados na placa equatorial."],
  ["biologia", 1, 2, "Citologia", "A organela responsável pela respiração celular é:", ["ribossomo", "complexo golgiense", "mitocôndria", "lisossomo", "centríolo"], "c", "A mitocôndria realiza o ciclo de Krebs e a cadeia respiratória."],
  ["biologia", 3, 3, "Genética", "No cruzamento $Aa \\times Aa$, a proporção esperada de descendentes $aa$ é:", ["$0$", "$1/4$", "$1/2$", "$3/4$", "$1$"], "b", "Quadro de Punnett: $AA$, $Aa$, $Aa$, $aa$, ou seja, $1/4$ de $aa$."],
  ["geografia", 1, 1, "Movimentos da Terra", "A sucessão dos dias e das noites é consequência do movimento de:", ["translação", "rotação", "precessão", "nutação", "revolução lunar"], "b", "A rotação, de cerca de 24 h, faz cada face da Terra ficar voltada ou não para o Sol."],
  ["geografia", 1, 2, "Movimentos da Terra", "As estações do ano ocorrem principalmente por causa:", ["da distância variável entre a Terra e o Sol", "da inclinação do eixo terrestre combinada à translação", "da rotação da Terra", "das fases da Lua", "das correntes marítimas"], "b", "O eixo inclinado (cerca de 23,5°) faz a incidência solar variar ao longo da translação."],
  ["geografia", 2, 2, "Urbanização", "O processo em que uma cidade se expande e se integra fisicamente a outra é chamado de:", ["metropolização", "conurbação", "gentrificação", "megalópole", "êxodo rural"], "b", "Conurbação é o encontro das manchas urbanas de duas ou mais cidades."],
  ["historia", 1, 1, "Antiguidade", "A democracia ateniense excluía da participação política:", ["os cidadãos homens adultos", "mulheres, estrangeiros e escravizados", "os proprietários de terra", "os soldados", "os comerciantes atenienses"], "b", "Só os cidadãos homens, filhos de atenienses, participavam da assembleia."],
  ["historia", 2, 2, "Brasil Colônia", "A principal atividade econômica de Minas Gerais no século XVIII foi:", ["o cultivo de café", "a mineração de ouro e diamantes", "a produção de açúcar", "a pecuária de corte", "a extração de borracha"], "b", "O ciclo do ouro deslocou o eixo econômico da colônia para Minas Gerais."],
  ["historia", 3, 3, "República", "A chamada \"política do café com leite\" refere-se à alternância no poder entre:", ["Rio de Janeiro e Bahia", "São Paulo e Minas Gerais", "Minas Gerais e Rio Grande do Sul", "São Paulo e Pernambuco", "Paraná e Santa Catarina"], "b", "Oligarquias paulista (café) e mineira (leite) se revezaram na Presidência na Primeira República."],
  ["portugues", 1, 1, "Gramática", "Assinale a frase com concordância verbal correta:", ["Fazem dois anos que estudo.", "Houveram muitos problemas.", "Faz dois anos que estudo.", "Existe muitas dúvidas.", "Haviam vagas abertas."], "c", "\"Fazer\" indicando tempo é impessoal: fica no singular."],
  ["portugues", 2, 2, "Interpretação", "Em \"Ele estava tão cansado que dormiu no ônibus\", a oração destacada após \"que\" expressa:", ["causa", "consequência", "finalidade", "concessão", "condição"], "b", "A estrutura \"tão... que\" introduz uma oração consecutiva (consequência)."],
  ["literatura", 2, 2, "Romantismo", "Qual obra é representativa do indianismo romântico brasileiro?", ["Dom Casmurro", "Iracema", "O Cortiço", "Vidas Secas", "Macunaíma"], "b", "Iracema (1865), de José de Alencar, idealiza o indígena como herói nacional."],
  ["filosofia", 1, 2, "Filosofia antiga", "A frase \"Só sei que nada sei\" é atribuída a:", ["Platão", "Aristóteles", "Sócrates", "Heráclito", "Tales"], "c", "Sócrates usava a consciência da própria ignorância como ponto de partida do diálogo."],
  ["sociologia", 2, 2, "Pensadores clássicos", "O conceito de \"fato social\" foi formulado por:", ["Max Weber", "Karl Marx", "Émile Durkheim", "Auguste Comte", "Pierre Bourdieu"], "c", "Para Durkheim, fatos sociais são exteriores, gerais e coercitivos."],
  ["lingua-estrangeira", 1, 1, "Inglês", "Choose the correct option: \"She ___ to school every day.\"", ["go", "goes", "going", "gone", "is go"], "b", "Terceira pessoa do singular no presente simples: *goes*."],
  ["biologia", 2, 2, "Ecologia", "Explique, com suas palavras, a diferença entre cadeia alimentar e teia alimentar.", null, null, "Cadeia: sequência linear de quem come quem. Teia: conjunto de cadeias interligadas de um ecossistema, mais próxima da realidade."],
  ["matematica", 3, 3, "Geometria analítica", "Calcule a distância entre os pontos $A(1, 2)$ e $B(4, 6)$. Mostre o desenvolvimento.", null, null, "$d = \\sqrt{(4-1)^2 + (6-2)^2} = \\sqrt{9 + 16} = 5$."],
];

// Questões exclusivas de simulado (publicada = false: não aparecem no banco).
const SIM_ABERTO = [
  ["fisica", 1, 2, "Cinemática", "Um móvel tem posição $s = 10 + 3t$ (SI). Sua posição em $t = 4$ s é:", ["12 m", "22 m", "34 m", "13 m", "40 m"], "b", "$s = 10 + 3 \\cdot 4 = 22$ m."],
  ["matematica", 1, 2, "Funções", "A função $h(x) = -2x + 8$ é:", ["crescente", "decrescente", "constante", "quadrática", "exponencial"], "b", "Coeficiente angular negativo: decrescente."],
  ["biologia", 1, 1, "Citologia", "A membrana plasmática é formada principalmente por:", ["celulose", "fosfolipídios e proteínas", "quitina", "amido", "DNA"], "b", "Modelo do mosaico fluido: bicamada de fosfolipídios com proteínas."],
  ["quimica", 1, 2, "Atomística", "Íons com o mesmo número de elétrons são chamados de:", ["isótopos", "isóbaros", "isótonos", "isoeletrônicos", "alótropos"], "d", "Isoeletrônicos têm a mesma quantidade de elétrons."],
  ["fisica", 1, 2, "Cinemática", "No vácuo, uma pedra e uma pena são soltas da mesma altura ao mesmo tempo. Qual chega primeiro ao chão? Justifique.", null, null, "Chegam juntas: sem resistência do ar, as duas têm a mesma aceleração (a da gravidade), que não depende da massa."],
];
const SIM_FECHADO = [
  ["geografia", 1, 1, "Movimentos da Terra", "O movimento de translação dura aproximadamente:", ["24 horas", "30 dias", "365 dias", "12 horas", "7 dias"], "c", "A Terra leva cerca de 365 dias e 6 horas para dar a volta no Sol."],
  ["fisica", 1, 2, "Cinemática", "Uma bola cai do repouso por 2 s ($g = 10\\,\\text{m/s}^2$). Qual a altura percorrida?", ["10 m", "20 m", "40 m", "5 m", "2 m"], "b", "$h = \\dfrac{g t^2}{2} = \\dfrac{10 \\cdot 4}{2} = 20$ m."],
  ["biologia", 1, 2, "Divisão celular", "A fase em que as cromátides-irmãs se separam é a:", ["prófase", "metáfase", "anáfase", "telófase", "intérfase"], "c", "Na anáfase as fibras do fuso puxam as cromátides para os polos."],
  ["matematica", 1, 2, "Funções", "Determine $f(-1)$ para $f(x) = x^2 - 3x$ e explique o cálculo.", null, null, "$f(-1) = 1 + 3 = 4$."],
];

function questionRow(q, disc, assuntoId, publicada, criado_por) {
  const [slug, modulo, dificuldade, , enunciado, alts, gab, resolucao] = q;
  return {
    disciplina_id: disc[slug],
    assunto_id: assuntoId,
    modulo,
    dificuldade,
    tipo: alts ? "objetiva" : "discursiva",
    origem: "autoral",
    origem_detalhe: "Questão de exemplo",
    enunciado,
    alternativas: alts ? alts.map((texto, i) => ({ id: "abcde"[i], texto })) : [],
    gabarito: gab,
    resolucao,
    pontos: alts ? 1 : 2,
    publicada,
    is_exemplo: true,
    is_demo: true,
    criado_por,
  };
}

/* ------------------------------------------------------------------ seed */

async function seed() {
  await reset();
  const disc = await ensureDisciplinas();
  const prev = loadSecrets();
  const pw = (email) => prev[email] ?? newPassword();

  // Turma e contas.
  const turma = must("turma")(await db.from("turmas").insert({ nome: "Demonstração", tipo: "demo", modulos: [1, 2, 3], ano: new Date().getFullYear() + 1, is_demo: true }).select("id").single()).id;
  const contas = {
    aluno: { email: `aluno@${DOMAIN}`, nome: "Júlia Demonstração", role: "aluno" },
    professor: { email: `professor@${DOMAIN}`, nome: "Prof. Rafael Demonstração", role: "professor" },
    admin: { email: `admin@${DOMAIN}`, nome: "Coordenação Demonstração", role: "admin" },
  };
  const ids = {};
  for (const [k, c] of Object.entries(contas)) {
    c.senha = pw(c.email);
    ids[k] = await createUser(c.email, c.nome, c.role, c.senha, k === "aluno" ? { apelido: "Ju", whatsapp: "(32) 99999-0000" } : {});
  }
  const venc = new Date(Date.now() + 120 * DAY).toISOString().slice(0, 10);
  must("matrícula aluno")(
    await db.from("acessos").insert({
      user_id: ids.aluno,
      nome: contas.aluno.nome,
      whatsapp: "(32) 99999-0000",
      email: contas.aluno.email,
      turma_id: turma,
      inicio: today(),
      vencimento: venc,
      status: "ativo",
      ativado_em: iso(Date.now() - 20 * DAY),
      termos_versao: "2026-12",
      termos_aceite_em: iso(Date.now() - 20 * DAY),
      responsavel_nome: "Responsável Demonstração",
      responsavel_whatsapp: "(32) 98888-0000",
      is_demo: true,
    }),
  );
  must("turma_professores")(await db.from("turma_professores").insert({ turma_id: turma, professor_id: ids.professor }));
  must("professor_disciplinas")(
    await db.from("professor_disciplinas").insert(["fisica", "matematica"].map((s) => ({ professor_id: ids.professor, disciplina_id: disc[s], pode_editar: true }))),
  );

  // Colegas fictícios para o ranking (sem matrícula, sem acesso à plataforma).
  const colegas = [];
  for (const [i, nome] of ["Pedro", "Ana", "Lucas", "Bia"].entries()) {
    colegas.push(await createUser(`colega${i + 1}@${DOMAIN}`, `${nome} Demonstração`, "aluno", newPassword() + newPassword(), { apelido: nome }));
  }

  // Assuntos (por disciplina + módulo + título).
  const assuntoKey = (slug, modulo, titulo) => `${slug}|${modulo}|${titulo}`;
  const wanted = new Map();
  for (const q of [...Q, ...SIM_ABERTO, ...SIM_FECHADO]) wanted.set(assuntoKey(q[0], q[1], q[3]), { disciplina_id: disc[q[0]], modulo: q[1], titulo: q[3], is_demo: true });
  wanted.set(assuntoKey("fisica", 2, "Oscilações"), { disciplina_id: disc.fisica, modulo: 2, titulo: "Oscilações", is_demo: true });
  const assuntosRows = must("assuntos")(await db.from("assuntos").insert([...wanted.values()]).select("id, disciplina_id, modulo, titulo"));
  const slugOf = Object.fromEntries(Object.entries(disc).map(([s, id]) => [id, s]));
  const assunto = Object.fromEntries(assuntosRows.map((a) => [assuntoKey(slugOf[a.disciplina_id], a.modulo, a.titulo), a.id]));

  // Aulas com os vídeos locais (provedor "arquivo": só para demonstração).
  const aulas = must("aulas")(
    await db
      .from("aulas")
      .insert([
        { assunto_id: assunto["biologia|1|Divisão celular"], titulo: "Mitose: as fases em 10 minutos", descricao: "Prófase, metáfase, anáfase e telófase com exemplos de prova.", video_provedor: "arquivo", video_ref: "/videos/mitose.mp4", duracao_seg: 600, publicada: true, ordem: 1 },
        { assunto_id: assunto["fisica|2|Oscilações"], titulo: "Pêndulo simples e período", descricao: "Por que o período não depende da massa.", video_provedor: "arquivo", video_ref: "/videos/pendulo.mp4", duracao_seg: 540, publicada: true, ordem: 1 },
        { assunto_id: assunto["geografia|1|Movimentos da Terra"], titulo: "Rotação, translação e as estações", descricao: "O que cai no PISM sobre movimentos da Terra.", video_provedor: "arquivo", video_ref: "/videos/terra.mp4", duracao_seg: 720, publicada: true, ordem: 1 },
        { assunto_id: assunto["fisica|1|Cinemática"], titulo: "Velocidade média sem decoreba", descricao: "Aula em rascunho (só a equipe vê).", video_provedor: "arquivo", video_ref: "/videos/pendulo.mp4", duracao_seg: 480, publicada: false, ordem: 1 },
      ].map((a) => ({ ...a, is_demo: true, criado_por: ids.professor })))
      .select("id, titulo"),
  );
  must("materiais")(await db.from("aula_materiais").insert([{ aula_id: aulas[0].id, nome: "Resumo da mitose (PDF de exemplo)", url: "https://example.com/resumo-mitose.pdf", ordem: 0 }]));

  // Banco de questões de exemplo.
  const banco = must("questões")(
    await db.from("questoes").insert(Q.map((q) => questionRow(q, disc, assunto[assuntoKey(q[0], q[1], q[3])], true, ids.professor))).select("id, tipo, gabarito"),
  );
  const simA = must("questões do simulado aberto")(
    await db.from("questoes").insert(SIM_ABERTO.map((q) => questionRow(q, disc, assunto[assuntoKey(q[0], q[1], q[3])], false, ids.professor))).select("id, tipo, gabarito, pontos"),
  );
  const simF = must("questões do simulado encerrado")(
    await db.from("questoes").insert(SIM_FECHADO.map((q) => questionRow(q, disc, assunto[assuntoKey(q[0], q[1], q[3])], false, ids.professor))).select("id, tipo, gabarito, pontos"),
  );

  // Simulados: um aberto agora, um encerrado e corrigido (com ranking).
  const now = Date.now();
  const [aberto, fechado] = must("simulados")(
    await db
      .from("simulados")
      .insert([
        { titulo: "Simulado PISM 1 · semana 1", descricao: "5 questões, 30 minutos. Gabarito e ranking saem quando o simulado fechar.", modulo: 1, duracao_min: 30, abre_em: iso(now - 2 * 3_600_000), fecha_em: iso(now + 7 * DAY), is_demo: true, criado_por: ids.professor },
        { titulo: "Simulado de diagnóstico", descricao: "Já corrigido: veja o resultado, a correção da discursiva e o ranking.", modulo: 1, duracao_min: 40, abre_em: iso(now - 12 * DAY), fecha_em: iso(now - 5 * DAY), is_demo: true, criado_por: ids.professor },
      ])
      .select("id"),
  );
  must("simulado_turmas")(await db.from("simulado_turmas").insert([aberto, fechado].map((s) => ({ simulado_id: s.id, turma_id: turma }))));
  must("simulado_questoes")(
    await db.from("simulado_questoes").insert([
      ...simA.map((q, i) => ({ simulado_id: aberto.id, questao_id: q.id, ordem: i + 1, pontos: q.pontos })),
      ...simF.map((q, i) => ({ simulado_id: fechado.id, questao_id: q.id, ordem: i + 1, pontos: q.pontos })),
    ]),
  );
  // Tentativas do simulado encerrado: a aluna e os colegas.
  const notaMax = simF.reduce((a, q) => a + Number(q.pontos), 0);
  const perfis = [
    { uid: ids.aluno, acertos: [true, true, false], disc: 1.5, coment: "Boa! Faltou mostrar o passo $(-1)^2 = 1$ explicitamente." },
    { uid: colegas[0], acertos: [true, true, true], disc: 2 },
    { uid: colegas[1], acertos: [true, false, true], disc: 1 },
    { uid: colegas[2], acertos: [false, true, false], disc: 0.5 },
    { uid: colegas[3], acertos: [true, false, false], disc: 2 },
  ];
  for (const [i, p] of perfis.entries()) {
    const enviado = now - (8 - i * 0.3) * DAY;
    const objs = simF.filter((q) => q.tipo === "objetiva");
    const nota = objs.reduce((a, q, j) => a + (p.acertos[j] ? Number(q.pontos) : 0), 0) + p.disc;
    const t = must("tentativa")(
      await db
        .from("simulado_tentativas")
        .insert({ simulado_id: fechado.id, user_id: p.uid, iniciado_em: iso(enviado - 35 * 60_000), prazo_em: iso(enviado + 5 * 60_000), enviado_em: iso(enviado), status: "corrigido", nota, nota_max: notaMax, is_demo: true })
        .select("id")
        .single(),
    );
    const wrong = (g) => "abcde".replace(g, "")[randomInt(4)];
    must("respostas do simulado")(
      await db.from("simulado_respostas").insert(
        simF.map((q) => {
          if (q.tipo === "discursiva")
            return { tentativa_id: t.id, questao_id: q.id, resposta: "f(-1) = (-1)² - 3·(-1) = 1 + 3 = 4", pontos: p.disc, correta: p.disc >= Number(q.pontos), comentario: p.coment ?? null, corrigido_por: ids.professor, corrigido_em: iso(enviado + DAY), tempo_seg: 300 };
          const ok = p.acertos[objs.indexOf(q)];
          return { tentativa_id: t.id, questao_id: q.id, resposta: ok ? q.gabarito : wrong(q.gabarito), correta: ok, pontos: ok ? Number(q.pontos) : 0, tempo_seg: 120 + randomInt(200) };
        }),
      ),
    );
  }

  // Um colega já entregou o simulado aberto: a discursiva dele fica na fila de correção do professor.
  {
    const enviado = now - 3_600_000;
    const objs = simA.filter((q) => q.tipo === "objetiva");
    const t = must("tentativa pendente")(
      await db
        .from("simulado_tentativas")
        .insert({ simulado_id: aberto.id, user_id: colegas[0], iniciado_em: iso(enviado - 25 * 60_000), prazo_em: iso(enviado + 5 * 60_000), enviado_em: iso(enviado), status: "enviado", nota: objs.reduce((a, q) => a + Number(q.pontos), 0) - 1, nota_max: simA.reduce((a, q) => a + Number(q.pontos), 0), is_demo: true })
        .select("id")
        .single(),
    );
    must("respostas pendentes")(
      await db.from("simulado_respostas").insert(
        simA.map((q, i) =>
          q.tipo === "discursiva"
            ? { tentativa_id: t.id, questao_id: q.id, resposta: "Chegam juntas, porque no vácuo não tem ar freando e a gravidade acelera tudo igual, independente do peso.", tempo_seg: 420 }
            : { tentativa_id: t.id, questao_id: q.id, resposta: i === 0 ? "abcde".replace(q.gabarito, "")[0] : q.gabarito, correta: i !== 0, pontos: i === 0 ? 0 : Number(q.pontos), tempo_seg: 150 },
        ),
      ),
    );
  }

  // Histórico da aluna: questões nas últimas semanas (gráficos e sequência de estudo).
  const objetivas = banco.filter((q) => q.tipo === "objetiva");
  const respostas = [];
  for (let d = 0; d < 21; d++) {
    if (d > 4 && randomInt(3) === 0) continue; // últimos 5 dias seguidos, antes disso com falhas
    const n = d === 0 ? 2 : 2 + randomInt(4);
    for (let k = 0; k < n; k++) {
      const q = objetivas[(d * 7 + k * 3) % objetivas.length];
      const ok = randomInt(100) < 68;
      respostas.push({ user_id: ids.aluno, questao_id: q.id, resposta: ok ? q.gabarito : "abcde".replace(q.gabarito, "")[randomInt(4)], correta: ok, criado_em: iso(now - d * DAY - randomInt(8) * 3_600_000) });
    }
  }
  must("respostas do banco")(await db.from("questao_respostas").insert(respostas));
  must("favoritas")(await db.from("questao_favoritas").insert(objetivas.slice(0, 3).map((q) => ({ user_id: ids.aluno, questao_id: q.id }))));
  must("progresso")(
    await db.from("aula_progresso").insert([
      { user_id: ids.aluno, aula_id: aulas[0].id, posicao_seg: 600, concluida: true, atualizado_em: iso(now - 2 * DAY) },
      { user_id: ids.aluno, aula_id: aulas[1].id, posicao_seg: 215, concluida: false, atualizado_em: iso(now - 3_600_000) },
    ]),
  );
  must("anotação")(await db.from("aula_anotacoes").insert({ user_id: ids.aluno, aula_id: aulas[1].id, tempo_seg: 180, texto: "T não depende da massa! Cai muito." }));
  must("dúvidas")(
    await db.from("aula_duvidas").insert([
      { aula_id: aulas[0].id, user_id: ids.aluno, texto: "Qual a diferença entre cromátide e cromossomo?", resposta: "Cromossomo é a estrutura inteira; depois da duplicação ele tem duas cromátides-irmãs, unidas pelo centrômero.", respondida_por: ids.professor, respondida_em: iso(now - DAY), criado_em: iso(now - 2 * DAY), is_demo: true },
      { aula_id: aulas[1].id, user_id: ids.aluno, texto: "Se o pêndulo for para a Lua, o período aumenta ou diminui?", criado_em: iso(now - 3 * 3_600_000), is_demo: true },
    ]),
  );

  // Lives: uma acontecendo agora, duas próximas, uma passada com gravação.
  const lives = must("lives")(
    await db
      .from("lives")
      .insert([
        { titulo: "Plantão de Física: cinemática", descricao: "Tire dúvidas da lista da semana.", disciplina_id: disc.fisica, professor_id: ids.professor, inicio: iso(now - 10 * 60_000), duracao_min: 90, plataforma: "zoom" },
        { titulo: "Revisão de Biologia: divisão celular", disciplina_id: disc.biologia, professor_id: ids.professor, inicio: iso(now + 2 * DAY), duracao_min: 60, plataforma: "zoom" },
        { titulo: "Correção comentada do simulado", disciplina_id: null, professor_id: ids.professor, inicio: iso(now + 8 * DAY), duracao_min: 60, plataforma: "zoom" },
        { titulo: "Aulão de Geografia: movimentos da Terra", disciplina_id: disc.geografia, professor_id: ids.professor, inicio: iso(now - 6 * DAY), duracao_min: 60, plataforma: "zoom" },
      ].map((l) => ({ ...l, is_demo: true, criado_por: ids.professor })))
      .select("id"),
  );
  must("live_turmas")(await db.from("live_turmas").insert(lives.map((l) => ({ live_id: l.id, turma_id: turma }))));
  const grav = must("gravação")(
    await db
      .from("aulas")
      .insert({ assunto_id: assunto["geografia|1|Movimentos da Terra"], titulo: "Aulão de Geografia: movimentos da Terra (gravação)", video_provedor: "arquivo", video_ref: "/videos/terra.mp4", duracao_seg: 3600, publicada: true, live_id: lives[3].id, ordem: 2, is_demo: true, criado_por: ids.professor })
      .select("id")
      .single(),
  );
  must("link da gravação")(await db.from("lives").update({ gravacao_url: `/aluno/aulas/${grav.id}` }).eq("id", lives[3].id));

  // Agenda e avisos.
  const at = (days, h) => {
    const d = new Date(now + days * DAY);
    d.setUTCHours(h + 3, 0, 0, 0);
    return d.toISOString();
  };
  must("eventos")(
    await db.from("eventos").insert(
      [
        { titulo: "Aula presencial: Matemática", tipo: "aula_presencial", inicio: at(1, 19), fim: at(1, 21), local: "Sala 2", turma_id: turma },
        { titulo: "Plantão de dúvidas presencial", tipo: "plantao", inicio: at(4, 14), fim: at(4, 16), local: "Biblioteca", turma_id: turma },
        { titulo: "Prazo de exemplo: inscrição no PISM", descricao: "Data fictícia. Confira o calendário oficial da COPESE/UFJF.", tipo: "prazo_pism", inicio: at(10, 12), dia_inteiro: true, turma_id: turma },
        { titulo: "Reunião com os responsáveis", tipo: "escola", inicio: at(13, 19), fim: at(13, 20), local: "Auditório", turma_id: turma },
      ].map((e) => ({ dia_inteiro: false, fim: null, descricao: null, local: null, ...e, is_demo: true, criado_por: ids.admin })),
    ),
  );
  must("avisos")(
    await db.from("avisos").insert([
      { titulo: "Bem-vindo(a) à plataforma!", corpo: "Comece pelo seu plano de estudos: ele monta a semana a partir do seu tempo livre e das suas dificuldades.", fixado: true, turma_id: turma, autor_id: ids.admin, publicado_em: iso(now - 20 * DAY), is_demo: true },
      { titulo: "Simulado da semana liberado", fixado: false, corpo: "O Simulado PISM 1 · semana 1 já está aberto. Separe 30 minutos sem interrupção.", turma_id: turma, autor_id: ids.professor, publicado_em: iso(now - 2 * 3_600_000), is_demo: true },
    ]),
  );
  must("notificações")(
    await db.from("notificacoes").insert([
      { user_id: ids.aluno, tipo: "simulado", titulo: "Novo simulado: Simulado PISM 1 · semana 1", link: `/aluno/simulados/${aberto.id}`, criado_em: iso(now - 2 * 3_600_000) },
      { user_id: ids.aluno, tipo: "duvida", titulo: "O professor respondeu a sua dúvida", corpo: aulas[0].titulo, link: `/aluno/aulas/${aulas[0].id}`, criado_em: iso(now - DAY) },
      { user_id: ids.aluno, tipo: "correcao", titulo: "Seu simulado foi corrigido", corpo: "Simulado de diagnóstico", link: `/aluno/simulados/${fechado.id}/resultado`, criado_em: iso(now - 4 * DAY), lida_em: iso(now - 4 * DAY) },
    ]),
  );

  // Matrícula pendente com token de demonstração (para mostrar a ativação).
  const pend = must("matrícula pendente")(
    await db.from("acessos").insert({ nome: "Visitante da Demonstração", whatsapp: "(32) 97777-0000", turma_id: turma, inicio: today(), vencimento: venc, status: "pendente", is_demo: true, criado_por: ids.admin }).select("id").single(),
  );
  const A = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const part = () => Array.from({ length: 4 }, () => A[randomInt(A.length)]).join("");
  const token = `PISM-${part()}-${part()}`;
  must("token")(
    await db.from("tokens_ativacao").insert({ acesso_id: pend.id, token_hash: createHash("sha256").update(token).digest("hex"), final: token.slice(-4), expira_em: iso(now + 30 * DAY), criado_por: ids.admin }),
  );

  // Arquivo local com os acessos (fora do git).
  mkdirSync("docs", { recursive: true });
  writeFileSync(
    SECRETS,
    `# Acessos da demonstração (NÃO versionar, NÃO publicar)

Gerado por \`npm run demo:seed\` em ${new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}. Apague tudo com \`npm run demo:reset\`.

- ${contas.aluno.email} · senha: \`${contas.aluno.senha}\` (aluna)
- ${contas.professor.email} · senha: \`${contas.professor.senha}\` (professor: Física e Matemática)
- ${contas.admin.email} · senha: \`${contas.admin.senha}\` (administração)

Token de ativação (uso único, vale 30 dias): \`${token}\`
Link direto: /ativar?codigo=${token}

Se o token for usado na reunião, rode \`npm run demo:seed\` de novo para gerar outro (as senhas acima se mantêm).
`,
  );
  console.log(`Demonstração criada. Acessos em ${SECRETS}.`);
}

const cmd = process.argv[2];
if (cmd === "seed") await seed();
else if (cmd === "reset") await reset();
else {
  console.error("Uso: node scripts/demo.mjs seed|reset");
  process.exit(1);
}
