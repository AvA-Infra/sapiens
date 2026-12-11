/**
 * CURSOS DO SAPIENS: toda a configuração num lugar só.
 *
 * Para adicionar um curso novo: copie um dos blocos abaixo (biomedicas, exatas ou humanas), troque o `id`
 * (vira o endereço: /<id>), as cores em src/app/globals.css ([data-course="<id>"]) e o conteúdo.
 * A página pública, a entrada animada, a matrícula, a área do aluno e o seed do banco
 * (scripts/seed-from-config.ts) leem daqui.
 *
 * O QUE É EXEMPLO (trocar antes de publicar):
 *  - preços dos planos (`plans`), marcados com `sample: true`: ficam escondidos ("Valores sob consulta") até virarem false;
 *  - nomes e minibios dos professores (`teachers`), marcados com `sample: true`;
 *  - depoimentos (`testimonials`), marcados com `sample: true`: a seção some até haver um com `sample: false`;
 *  - os vídeos das aulas são clipes de exemplo de acervos abertos (créditos na página /creditos, src/app/(public)/creditos/page.tsx).
 * O QUE É REAL: os aprovados vêm das publicações do Instagram da escola (src/config/approved-data.ts).
 */

export type CourseId = "biomedicas" | "exatas" | "humanas";

export type Choice = { id: string; text: string };
export type Exercise = {
  id: string;
  prompt: string;
  choices: Choice[];
  answer: string;
  explanation: string;
};

export type Material = { name: string; kind: "PDF" | "Lista" | "Mapa mental"; pages: number };

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  /** Aula grátis: assistível na página pública, sem login. */
  free?: boolean;
  summary: string;
  materials?: Material[];
  /** Exercícios da aula. Sem eles, a aula usa o banco do módulo. */
  exercises?: Exercise[];
};

export type Module = { id: string; title: string; lessons: Lesson[]; exercises: Exercise[] };
export type Subject = { id: string; name: string; modules: Module[] };

export type Teacher = { id: string; name: string; subject: string; bio: string; sample: true };
/** sample: true = depoimento de exemplo, que não aparece no site. A seção de depoimentos só aparece quando houver um real (sample: false). */
export type Testimonial = { id: string; author: string; detail: string; text: string; sample: boolean };

export type Plan = {
  id: "mensal" | "semestral" | "anual";
  name: string;
  months: number;
  /** Preço por mês, em centavos (EXEMPLO). */
  monthlyCents: number;
  /** Frase curta: para quem é o plano. */
  pitch: string;
  includes: string[];
  recommended?: boolean;
  /**
   * true = preço de EXEMPLO: o site não mostra o valor (mostra "Valores sob consulta" e leva ao WhatsApp)
   * e o plano não entra na matrícula. Ao pôr o preço real, troque para false: valor e checkout voltam sozinhos.
   */
  sample: boolean;
};

export type Faq = { q: string; a: string };

export type Course = {
  id: CourseId;
  name: string;
  /** Nome curto, no seletor e nos núcleos da entrada. */
  short: string;
  /** Marca do curso. Só Biomédicas é SAPIENS; os outros cursos ainda não têm nome. */
  brand: string;
  /** true enquanto o nome do curso não foi definido pela escola. */
  brandPending?: boolean;
  /** Cor do curso (a mesma de [data-course] em globals.css), para o canvas da entrada animada. */
  color: string;
  /** Tom escuro da cor do curso: fundo da transição para a página do curso. */
  deep: string;
  /** Uma linha: para quem é. */
  promise: string;
  heroTitle: string;
  heroLead: string;
  /** Carreiras-alvo, na ordem em que aparecem. */
  careers: string[];
  /** Fotografias do mundo do curso (em /public/fotos). */
  images: { hero: string; heroAlt: string; second: string; secondAlt: string; third: string; thirdAlt: string };
  video: { src: string; poster: string };
  /** Cursos do mural de aprovados que pertencem a este curso: nomes exatos e prefixos (ex.: "Engenharia"). */
  approvedMatch: { exact: string[]; prefix?: string[] };
  method: { title: string; text: string }[];
  subjects: Subject[];
  teachers: Teacher[];
  testimonials: Testimonial[];
  plans: Plan[];
  faq: Faq[];
  whatsapp: string;
};

/* ---------------------------------------------------------------------------------------------
   Perguntas comuns a todos os cursos (acesso, pagamento, cancelamento, certificado).
--------------------------------------------------------------------------------------------- */
const commonFaq: Faq[] = [
  {
    q: "Como eu acesso as aulas depois de pagar?",
    a: "Assim que o pagamento é confirmado, a área do aluno abre na hora. Você entra com o e-mail e a senha do cadastro, no computador ou no celular, quantas vezes quiser durante o plano.",
  },
  {
    q: "Quais formas de pagamento vocês aceitam?",
    a: "Pix, com liberação imediata, e cartão de crédito, em até 12 vezes nos planos semestral e anual. O pagamento é processado por uma operadora certificada; a escola nunca vê o número do seu cartão.",
  },
  {
    q: "Posso cancelar?",
    a: "Pode. Nos primeiros 7 dias o dinheiro volta inteiro, sem precisar explicar o motivo. No plano mensal você cancela quando quiser e não há cobrança seguinte; nos planos longos, a parte não usada é devolvida conforme o contrato.",
  },
  {
    q: "Recebo certificado?",
    a: "Sim. Ao concluir 75% das aulas de uma matéria, o certificado de horas daquela matéria fica disponível para baixar no seu perfil, com a carga horária assistida.",
  },
  {
    q: "As aulas ficam gravadas ou são ao vivo?",
    a: "Gravadas, em blocos de 15 a 40 minutos, para você assistir no seu ritmo. Cada aula traz material em PDF e exercícios com correção na hora.",
  },
];

/* ---------------------------------------------------------------------------------------------
   BIOMÉDICAS
--------------------------------------------------------------------------------------------- */
const biomedicas: Course = {
  id: "biomedicas",
  name: "Biomédicas",
  short: "Biomédicas",
  brand: "SAPIENS",
  color: "#1f4fbf",
  deep: "#0b2545",
  promise: "Medicina, Odontologia, Enfermagem e toda a área da saúde.",
  heroTitle: "A vaga em Medicina começa na célula",
  heroLead:
    "Biologia, Química e Física com a profundidade que as federais cobram, organizadas aula por aula para quem disputa as notas de corte mais altas do país.",
  careers: ["Medicina", "Odontologia", "Enfermagem", "Farmácia", "Biomedicina", "Veterinária"],
  images: {
    hero: "/fotos/celulas-fluorescencia.jpg",
    heroAlt: "Células em microscopia de fluorescência, com núcleos e filamentos em azul-turquesa",
    second: "/fotos/laboratorio-microscopio.jpg",
    secondAlt: "Pesquisadora de jaleco observa uma amostra ao microscópio",
    third: "/fotos/coracao-modelo.jpg",
    thirdAlt: "Modelo anatômico de coração com vasos em vermelho e azul",
  },
  video: { src: "/videos/mitose.mp4", poster: "/videos/mitose.jpg" },
  approvedMatch: {
    exact: [
      "Medicina",
      "Odontologia",
      "Enfermagem",
      "Enfermagem e Obstetrícia",
      "Farmácia",
      "Biomedicina",
      "Medicina Veterinária",
      "Educação Física",
      "Psicologia",
      "Nutrição",
      "Ciências da Natureza",
    ],
  },
  method: [
    {
      title: "Teoria curta, exercício logo depois",
      text: "Cada aula tem de 15 a 40 minutos e termina com questões de vestibulares de Medicina. Você descobre o que não entendeu enquanto o assunto ainda está fresco.",
    },
    {
      title: "Biologia como ela cai na prova",
      text: "Citologia, genética e fisiologia estão na ordem em que um assunto depende do outro. Nada de decorar listas soltas.",
    },
    {
      title: "Correção que explica o porquê",
      text: "Errou? A explicação aparece na hora, com o raciocínio da alternativa certa e a pegadinha das erradas.",
    },
    {
      title: "Progresso que você enxerga",
      text: "Cada matéria mostra quanto falta. No painel, a próxima aula já espera por você.",
    },
  ],
  subjects: [
    {
      id: "bio-biologia",
      name: "Biologia",
      modules: [
        {
          id: "bio-citologia",
          title: "Citologia: a célula por dentro",
          lessons: [
            {
              id: "bio-l1",
              title: "Membrana plasmática e transportes",
              minutes: 32,
              free: true,
              summary:
                "Mosaico fluido, difusão, osmose e bomba de sódio e potássio: o assunto que abre a prova de Biologia de quase toda federal.",
              materials: [
                { name: "Resumo: transportes de membrana", kind: "PDF", pages: 6 },
                { name: "Mapa mental da célula", kind: "Mapa mental", pages: 1 },
              ],
              exercises: [
                {
                  id: "bio-l1-q1",
                  prompt:
                    "Hemácias colocadas em uma solução hipertônica de NaCl tendem a:",
                  choices: [
                    { id: "a", text: "inchar e romper, por entrada de água" },
                    { id: "b", text: "murchar, por saída de água por osmose" },
                    { id: "c", text: "manter o volume, pois a membrana é impermeável à água" },
                    { id: "d", text: "absorver NaCl por transporte ativo até o equilíbrio" },
                  ],
                  answer: "b",
                  explanation:
                    "Em meio hipertônico, a concentração de soluto fora é maior. A água sai da célula por osmose e a hemácia murcha (crenação). O rompimento acontece no caso oposto, em meio hipotônico.",
                },
                {
                  id: "bio-l1-q2",
                  prompt: "A bomba de sódio e potássio é um exemplo de:",
                  choices: [
                    { id: "a", text: "difusão simples" },
                    { id: "b", text: "difusão facilitada por canais" },
                    { id: "c", text: "transporte ativo, com gasto de ATP" },
                    { id: "d", text: "endocitose mediada por receptor" },
                  ],
                  answer: "c",
                  explanation:
                    "Ela move 3 Na⁺ para fora e 2 K⁺ para dentro contra o gradiente de concentração, por isso gasta ATP. É transporte ativo primário.",
                },
                {
                  id: "bio-l1-q3",
                  prompt: "Qual componente dá à membrana o caráter de 'mosaico'?",
                  choices: [
                    { id: "a", text: "As proteínas distribuídas na bicamada lipídica" },
                    { id: "b", text: "A parede celular de celulose" },
                    { id: "c", text: "O glicogênio armazenado no citoplasma" },
                    { id: "d", text: "Os ribossomos aderidos à face interna" },
                  ],
                  answer: "a",
                  explanation:
                    "No modelo de Singer e Nicolson, proteínas ficam espalhadas pela bicamada de fosfolipídios como peças de um mosaico, e ambos se movimentam: daí 'mosaico fluido'.",
                },
              ],
            },
            {
              id: "bio-l2",
              title: "Mitose: como uma célula vira duas",
              minutes: 28,
              free: true,
              summary:
                "Prófase, metáfase, anáfase e telófase em vídeo real de microscopia, com o que cada fase tem de cobrável.",
              materials: [{ name: "Fases da mitose em uma página", kind: "PDF", pages: 2 }],
              exercises: [
                {
                  id: "bio-l2-q1",
                  prompt: "Os cromossomos se alinham no plano equatorial da célula na:",
                  choices: [
                    { id: "a", text: "prófase" },
                    { id: "b", text: "metáfase" },
                    { id: "c", text: "anáfase" },
                    { id: "d", text: "telófase" },
                  ],
                  answer: "b",
                  explanation:
                    "Na metáfase, os cromossomos com condensação máxima se prendem às fibras do fuso e se alinham na placa equatorial. É a melhor fase para contar cromossomos (cariótipo).",
                },
                {
                  id: "bio-l2-q2",
                  prompt: "Uma célula com 2n = 46 cromossomos, ao fim da mitose, origina:",
                  choices: [
                    { id: "a", text: "duas células com 23 cromossomos" },
                    { id: "b", text: "quatro células com 23 cromossomos" },
                    { id: "c", text: "duas células com 46 cromossomos" },
                    { id: "d", text: "quatro células com 46 cromossomos" },
                  ],
                  answer: "c",
                  explanation:
                    "A mitose é equacional: mantém o número de cromossomos. Duas células-filhas idênticas, cada uma 2n = 46. Quatro células com n = 23 é o resultado da meiose.",
                },
              ],
            },
            { id: "bio-l3", title: "Organelas e síntese de proteínas", minutes: 36, summary: "Do DNA ao ribossomo, passando por retículo e Golgi: o caminho de uma proteína de exportação." },
            { id: "bio-l4", title: "Respiração celular e fermentação", minutes: 38, summary: "Glicólise, ciclo de Krebs e cadeia respiratória com o saldo de ATP que as provas pedem." },
          ],
          exercises: [
            {
              id: "bio-cit-b1",
              prompt: "Em qual organela ocorre o ciclo de Krebs?",
              choices: [
                { id: "a", text: "Citosol" },
                { id: "b", text: "Matriz mitocondrial" },
                { id: "c", text: "Complexo golgiense" },
                { id: "d", text: "Lisossomo" },
              ],
              answer: "b",
              explanation: "A glicólise ocorre no citosol; o ciclo de Krebs, na matriz mitocondrial; a cadeia respiratória, nas cristas da membrana interna da mitocôndria.",
            },
            {
              id: "bio-cit-b2",
              prompt: "Proteínas destinadas à exportação são produzidas principalmente em ribossomos:",
              choices: [
                { id: "a", text: "livres no citosol" },
                { id: "b", text: "aderidos ao retículo endoplasmático rugoso" },
                { id: "c", text: "do interior do núcleo" },
                { id: "d", text: "dos lisossomos" },
              ],
              answer: "b",
              explanation: "Ribossomos do RER sintetizam proteínas que seguem para o Golgi, são empacotadas em vesículas e saem da célula por exocitose.",
            },
          ],
        },
        {
          id: "bio-genetica",
          title: "Genética e evolução",
          lessons: [
            { id: "bio-l5", title: "Primeira Lei de Mendel", minutes: 30, summary: "Monoibridismo, heredogramas e as probabilidades que caem todo ano." },
            { id: "bio-l6", title: "Grupos sanguíneos ABO e Rh", minutes: 34, summary: "Polialelia, transfusões e eritroblastose fetal em questões de Medicina." },
            { id: "bio-l7", title: "Evolução: Darwin, Lamarck e a síntese moderna", minutes: 26, summary: "O que separa as teorias e como a prova tenta confundir as duas." },
          ],
          exercises: [
            {
              id: "bio-gen-b1",
              prompt: "Do cruzamento Aa × Aa, a proporção esperada de descendentes com fenótipo dominante é:",
              choices: [
                { id: "a", text: "1/4" },
                { id: "b", text: "1/2" },
                { id: "c", text: "3/4" },
                { id: "d", text: "1" },
              ],
              answer: "c",
              explanation: "Genótipos AA, Aa, Aa e aa (1:2:1). Três em quatro têm pelo menos um A, então 3/4 mostram o fenótipo dominante.",
            },
            {
              id: "bio-gen-b2",
              prompt: "Uma pessoa do grupo O pode doar sangue para:",
              choices: [
                { id: "a", text: "somente o grupo O" },
                { id: "b", text: "os grupos A, B, AB e O" },
                { id: "c", text: "somente o grupo AB" },
                { id: "d", text: "os grupos A e B, mas não AB" },
              ],
              answer: "b",
              explanation: "As hemácias do grupo O não têm aglutinogênios A nem B, por isso o grupo O é o doador universal no sistema ABO (considerando só o ABO).",
            },
          ],
        },
        {
          id: "bio-fisiologia",
          title: "Fisiologia humana",
          lessons: [
            { id: "bio-l8", title: "Sistema cardiovascular", minutes: 35, summary: "Pequena e grande circulação, pressão arterial e o coração em quatro câmaras." },
            { id: "bio-l9", title: "Sistema nervoso e sinapse", minutes: 33, summary: "Potencial de ação, neurotransmissores e os reflexos que a prova adora." },
            { id: "bio-l10", title: "Sistema endócrino", minutes: 29, summary: "Hipófise, tireoide, pâncreas e o controle da glicemia." },
          ],
          exercises: [
            {
              id: "bio-fis-b1",
              prompt: "O sangue rico em oxigênio chega ao coração pelas:",
              choices: [
                { id: "a", text: "veias cavas, no átrio direito" },
                { id: "b", text: "veias pulmonares, no átrio esquerdo" },
                { id: "c", text: "artérias pulmonares, no ventrículo direito" },
                { id: "d", text: "artéria aorta, no ventrículo esquerdo" },
              ],
              answer: "b",
              explanation: "O sangue oxigenado volta dos pulmões pelas veias pulmonares e entra no átrio esquerdo. É a pegadinha clássica: veia com sangue arterial.",
            },
          ],
        },
      ],
    },
    {
      id: "bio-quimica",
      name: "Química",
      modules: [
        {
          id: "bio-qgeral",
          title: "Química geral",
          lessons: [
            { id: "bio-l11", title: "Modelos atômicos", minutes: 24, summary: "De Dalton a Bohr, com os experimentos que derrubaram cada modelo." },
            { id: "bio-l12", title: "Ligações químicas e polaridade", minutes: 31, summary: "Iônica, covalente e metálica, e por que a água é polar." },
            { id: "bio-l13", title: "Estequiometria", minutes: 37, summary: "Mol, massa molar e a regra de três que resolve 80% das questões." },
          ],
          exercises: [
            {
              id: "bio-qg-b1",
              prompt: "Quantos mols há em 36 g de água (H₂O, massa molar 18 g/mol)?",
              choices: [
                { id: "a", text: "0,5 mol" },
                { id: "b", text: "1 mol" },
                { id: "c", text: "2 mol" },
                { id: "d", text: "18 mol" },
              ],
              answer: "c",
              explanation: "n = m / M = 36 / 18 = 2 mol.",
            },
          ],
        },
        {
          id: "bio-qorganica",
          title: "Química orgânica",
          lessons: [
            { id: "bio-l14", title: "Funções orgânicas", minutes: 34, summary: "Álcool, aldeído, cetona, ácido, éster e amina sem confusão." },
            { id: "bio-l15", title: "Isomeria", minutes: 30, summary: "Plana e espacial, com os fármacos que caem em Medicina." },
          ],
          exercises: [
            {
              id: "bio-qo-b1",
              prompt: "O grupo funcional –COOH caracteriza:",
              choices: [
                { id: "a", text: "álcoois" },
                { id: "b", text: "ácidos carboxílicos" },
                { id: "c", text: "ésteres" },
                { id: "d", text: "cetonas" },
              ],
              answer: "b",
              explanation: "A carboxila (–COOH) é o grupo dos ácidos carboxílicos, como o ácido acético do vinagre.",
            },
          ],
        },
      ],
    },
    {
      id: "bio-fisica",
      name: "Física",
      modules: [
        {
          id: "bio-fmec",
          title: "Mecânica para a saúde",
          lessons: [
            { id: "bio-l16", title: "Cinemática", minutes: 27, summary: "Velocidade, aceleração e gráficos: o essencial sem enrolação." },
            { id: "bio-l17", title: "Leis de Newton", minutes: 32, summary: "Força resultante, atrito e plano inclinado." },
            { id: "bio-l18", title: "Hidrostática e pressão sanguínea", minutes: 25, summary: "Stevin e Pascal aplicados ao corpo humano." },
          ],
          exercises: [
            {
              id: "bio-fm-b1",
              prompt: "Um carro vai de 0 a 20 m/s em 5 s. Sua aceleração média é:",
              choices: [
                { id: "a", text: "2 m/s²" },
                { id: "b", text: "4 m/s²" },
                { id: "c", text: "5 m/s²" },
                { id: "d", text: "100 m/s²" },
              ],
              answer: "b",
              explanation: "a = Δv / Δt = 20 / 5 = 4 m/s².",
            },
          ],
        },
      ],
    },
    {
      id: "bio-redacao",
      name: "Redação",
      modules: [
        {
          id: "bio-red",
          title: "Redação nota 1000",
          lessons: [
            { id: "bio-l19", title: "As cinco competências do ENEM", minutes: 22, summary: "O que o corretor avalia em cada uma e onde se perde mais ponto." },
            { id: "bio-l20", title: "Proposta de intervenção completa", minutes: 26, summary: "Agente, ação, meio, finalidade e detalhamento, com exemplos de 200 pontos." },
          ],
          exercises: [
            {
              id: "bio-red-b1",
              prompt: "A competência 5 da redação do ENEM avalia:",
              choices: [
                { id: "a", text: "o domínio da norma culta" },
                { id: "b", text: "a proposta de intervenção para o problema" },
                { id: "c", text: "a coesão entre os parágrafos" },
                { id: "d", text: "a compreensão do tema" },
              ],
              answer: "b",
              explanation: "A competência 5 pede uma proposta de intervenção detalhada e que respeite os direitos humanos.",
            },
          ],
        },
      ],
    },
  ],
  teachers: [
    { id: "t-bio-1", name: "Helena Prado", subject: "Biologia", bio: "Bióloga, mestre em Genética. Dá aula para turmas de Medicina há 12 anos.", sample: true },
    { id: "t-bio-2", name: "Rafael Moura", subject: "Química", bio: "Químico. Transforma estequiometria em conta de padaria.", sample: true },
    { id: "t-bio-3", name: "Camila Teixeira", subject: "Redação", bio: "Corretora de redação de vestibulares. Foco na competência 5.", sample: true },
  ],
  testimonials: [
    {
      id: "d-bio-1",
      author: "Aluna de Medicina",
      detail: "1º ano, faculdade particular",
      text: "Eu estudava sozinha e não sabia o que priorizar. Com as aulas em ordem e os exercícios logo depois, consegui enxergar onde estava errando em Biologia.",
      sample: true,
    },
    {
      id: "d-bio-2",
      author: "Aluno de Odontologia",
      detail: "Turma 2025",
      text: "A explicação depois de cada questão foi o que mudou. Eu errava a mesma pegadinha de genética toda semana até entender o porquê.",
      sample: true,
    },
  ],
  plans: [
    { id: "mensal", name: "Mensal", months: 1, monthlyCents: 18990, pitch: "Para começar agora e testar o ritmo.", includes: ["Todas as videoaulas do curso", "Material em PDF", "Exercícios com correção na hora"], sample: true },
    { id: "semestral", name: "Semestral", months: 6, monthlyCents: 14990, pitch: "Um semestre inteiro de preparação.", includes: ["Tudo do mensal", "Simulados mensais", "Certificado de horas"], recommended: true, sample: true },
    { id: "anual", name: "Anual", months: 12, monthlyCents: 11990, pitch: "Do primeiro dia de aula até a prova.", includes: ["Tudo do semestral", "Correção de 2 redações por mês", "Plano de estudos até o ENEM"], sample: true },
  ],
  faq: [
    {
      q: "Serve para quem vai prestar Medicina em faculdade particular?",
      a: "Serve. A maior parte das aprovações publicadas pelo SAPIENS é em Medicina, em faculdades públicas e particulares da região. O conteúdo cobre ENEM e os vestibulares próprios.",
    },
    ...commonFaq,
  ],
  whatsapp: "Olá! Vim pelo site e quero saber mais sobre o curso de Biomédicas.",
};

/* ---------------------------------------------------------------------------------------------
   EXATAS
--------------------------------------------------------------------------------------------- */
const exatas: Course = {
  id: "exatas",
  name: "Exatas",
  short: "Exatas",
  brand: "Nome a definir",
  brandPending: true,
  color: "#0b7563",
  deep: "#06392f",
  promise: "Engenharias, Arquitetura, Computação e Economia.",
  heroTitle: "Matemática com trajetória, não decoreba",
  heroLead:
    "Matemática, Física e Química resolvidas passo a passo, com o raciocínio que as provas de Engenharia cobram: cada fórmula nasce de um problema.",
  careers: ["Engenharias", "Arquitetura", "Computação", "Economia", "Química", "Física"],
  images: {
    hero: "/fotos/quadro-formulas.jpg",
    heroAlt: "Mão escreve fórmulas de limite a giz em um quadro-negro",
    second: "/fotos/compasso.jpg",
    secondAlt: "Mãos traçam circunferências com um compasso em um caderno",
    third: "/fotos/equilibrio.jpg",
    thirdAlt: "Esferas equilibradas sobre uma gangorra em pedestal de mármore",
  },
  video: { src: "/videos/pendulo.mp4", poster: "/videos/pendulo.jpg" },
  approvedMatch: { exact: ["Arquitetura", "Arquitetura e Urbanismo", "Química", "Ciências Econômicas"], prefix: ["Engenharia"] },
  method: [
    {
      title: "Resolução no quadro, sem pular etapa",
      text: "Toda questão é resolvida inteira, com o porquê de cada passagem. Você aprende o caminho, não só o gabarito.",
    },
    {
      title: "Da intuição à fórmula",
      text: "Primeiro o fenômeno, depois a equação. Cinemática começa com uma bola no ar, não com uma lista de letras.",
    },
    {
      title: "Listas em três níveis",
      text: "Fixação, ENEM e federal. Você sobe de nível quando acerta, e o placar mostra quando está pronto.",
    },
    {
      title: "Matemática básica sem vergonha",
      text: "Um módulo inteiro para quem travou em fração e porcentagem. Base firme antes da velocidade.",
    },
  ],
  subjects: [
    {
      id: "exa-matematica",
      name: "Matemática",
      modules: [
        {
          id: "exa-funcoes",
          title: "Funções",
          lessons: [
            {
              id: "exa-l1",
              title: "Função do 1º grau e leitura de gráficos",
              minutes: 29,
              free: true,
              summary: "Coeficiente angular, linear e a reta que aparece em toda prova de Ciências Exatas.",
              materials: [{ name: "Lista: função afim em 3 níveis", kind: "Lista", pages: 8 }],
              exercises: [
                {
                  id: "exa-l1-q1",
                  prompt: "A reta f(x) = 3x − 6 corta o eixo x no ponto:",
                  choices: [
                    { id: "a", text: "x = −6" },
                    { id: "b", text: "x = −2" },
                    { id: "c", text: "x = 2" },
                    { id: "d", text: "x = 3" },
                  ],
                  answer: "c",
                  explanation: "A raiz é onde f(x) = 0: 3x − 6 = 0, então x = 2.",
                },
                {
                  id: "exa-l1-q2",
                  prompt: "Um táxi cobra R$ 5,00 de bandeirada e R$ 2,50 por km. Uma corrida de 8 km custa:",
                  choices: [
                    { id: "a", text: "R$ 20,00" },
                    { id: "b", text: "R$ 25,00" },
                    { id: "c", text: "R$ 30,00" },
                    { id: "d", text: "R$ 40,00" },
                  ],
                  answer: "b",
                  explanation: "f(x) = 5 + 2,5x. Para x = 8: 5 + 20 = R$ 25,00.",
                },
              ],
            },
            { id: "exa-l2", title: "Função do 2º grau", minutes: 34, summary: "Vértice, raízes e o problema de área máxima." },
            { id: "exa-l3", title: "Exponencial e logaritmo", minutes: 38, summary: "Juros compostos, crescimento de bactérias e escala de pH." },
          ],
          exercises: [
            {
              id: "exa-fun-b1",
              prompt: "O vértice da parábola y = x² − 4x + 3 tem abscissa:",
              choices: [
                { id: "a", text: "x = 1" },
                { id: "b", text: "x = 2" },
                { id: "c", text: "x = 3" },
                { id: "d", text: "x = 4" },
              ],
              answer: "b",
              explanation: "xv = −b / 2a = 4 / 2 = 2.",
            },
          ],
        },
        {
          id: "exa-geometria",
          title: "Geometria",
          lessons: [
            { id: "exa-l4", title: "Semelhança de triângulos", minutes: 27, summary: "A sombra do prédio, a escada na parede e outras questões clássicas." },
            { id: "exa-l5", title: "Trigonometria no triângulo retângulo", minutes: 31, summary: "Seno, cosseno, tangente e a tabela que vale a pena saber de cor." },
            { id: "exa-l6", title: "Geometria espacial", minutes: 36, summary: "Prismas, cilindros, cones e esferas: volume e área sem fórmula decorada." },
          ],
          exercises: [
            {
              id: "exa-geo-b1",
              prompt: "Um cubo de aresta 3 cm tem volume de:",
              choices: [
                { id: "a", text: "9 cm³" },
                { id: "b", text: "18 cm³" },
                { id: "c", text: "27 cm³" },
                { id: "d", text: "54 cm³" },
              ],
              answer: "c",
              explanation: "V = a³ = 3³ = 27 cm³.",
            },
          ],
        },
      ],
    },
    {
      id: "exa-fisica",
      name: "Física",
      modules: [
        {
          id: "exa-mecanica",
          title: "Mecânica",
          lessons: [
            {
              id: "exa-l7",
              title: "Energia mecânica e o pêndulo",
              minutes: 26,
              free: true,
              summary: "Energia cinética e potencial trocando de lugar num pêndulo real: a conservação de energia que salva a prova.",
              materials: [{ name: "Resumo: energia e trabalho", kind: "PDF", pages: 4 }],
              exercises: [
                {
                  id: "exa-l7-q1",
                  prompt: "Sem atrito, no ponto mais baixo da trajetória de um pêndulo:",
                  choices: [
                    { id: "a", text: "a energia potencial é máxima" },
                    { id: "b", text: "a velocidade é máxima" },
                    { id: "c", text: "a energia mecânica é zero" },
                    { id: "d", text: "a velocidade é zero" },
                  ],
                  answer: "b",
                  explanation: "No ponto mais baixo, a energia potencial gravitacional é mínima e toda a energia mecânica está na forma cinética: a velocidade é máxima.",
                },
                {
                  id: "exa-l7-q2",
                  prompt: "Um corpo de 2 kg cai de 5 m de altura (g = 10 m/s²). Desprezando o ar, ele chega ao chão a:",
                  choices: [
                    { id: "a", text: "5 m/s" },
                    { id: "b", text: "10 m/s" },
                    { id: "c", text: "20 m/s" },
                    { id: "d", text: "50 m/s" },
                  ],
                  answer: "b",
                  explanation: "mgh = mv²/2 → v = √(2gh) = √100 = 10 m/s. A massa se cancela.",
                },
              ],
            },
            { id: "exa-l8", title: "Lançamento oblíquo", minutes: 33, summary: "A trajetória parabólica decomposta em dois movimentos simples." },
            { id: "exa-l9", title: "Quantidade de movimento e colisões", minutes: 30, summary: "Impulso, choques elásticos e o pêndulo balístico." },
          ],
          exercises: [
            {
              id: "exa-mec-b1",
              prompt: "No lançamento oblíquo, no ponto mais alto da trajetória, a velocidade:",
              choices: [
                { id: "a", text: "é zero" },
                { id: "b", text: "é só a componente horizontal" },
                { id: "c", text: "é só a componente vertical" },
                { id: "d", text: "é máxima" },
              ],
              answer: "b",
              explanation: "A componente vertical zera no topo; a horizontal se mantém (sem resistência do ar).",
            },
          ],
        },
        {
          id: "exa-eletricidade",
          title: "Eletricidade",
          lessons: [
            { id: "exa-l10", title: "Circuitos e Lei de Ohm", minutes: 32, summary: "Resistores em série e paralelo e a conta de luz no fim do mês." },
            { id: "exa-l11", title: "Campo elétrico", minutes: 28, summary: "Linhas de campo, força entre cargas e potencial." },
          ],
          exercises: [
            {
              id: "exa-ele-b1",
              prompt: "Um resistor de 10 Ω ligado a 20 V é percorrido por uma corrente de:",
              choices: [
                { id: "a", text: "0,5 A" },
                { id: "b", text: "2 A" },
                { id: "c", text: "10 A" },
                { id: "d", text: "200 A" },
              ],
              answer: "b",
              explanation: "U = R·i → i = 20 / 10 = 2 A.",
            },
          ],
        },
      ],
    },
    {
      id: "exa-quimica",
      name: "Química",
      modules: [
        {
          id: "exa-fisqui",
          title: "Físico-química",
          lessons: [
            { id: "exa-l12", title: "Termoquímica", minutes: 30, summary: "Entalpia, Lei de Hess e reações exo e endotérmicas." },
            { id: "exa-l13", title: "Eletroquímica", minutes: 35, summary: "Pilhas, eletrólise e a corrosão que a engenharia combate." },
          ],
          exercises: [
            {
              id: "exa-fq-b1",
              prompt: "Uma reação com ΔH < 0 é:",
              choices: [
                { id: "a", text: "endotérmica, absorve calor" },
                { id: "b", text: "exotérmica, libera calor" },
                { id: "c", text: "isotérmica" },
                { id: "d", text: "impossível de ocorrer" },
              ],
              answer: "b",
              explanation: "ΔH negativo significa que os produtos têm menos energia que os reagentes: a diferença sai como calor (exotérmica).",
            },
          ],
        },
      ],
    },
  ],
  teachers: [
    { id: "t-exa-1", name: "Bruno Siqueira", subject: "Matemática", bio: "Engenheiro civil. Resolve no quadro o que o livro deixa pular.", sample: true },
    { id: "t-exa-2", name: "Larissa Campos", subject: "Física", bio: "Física, mestre em Ensino de Ciências. Começa toda aula por um experimento.", sample: true },
    { id: "t-exa-3", name: "Diego Ramalho", subject: "Química", bio: "Químico industrial. Físico-química com cara de chão de fábrica.", sample: true },
  ],
  testimonials: [
    {
      id: "d-exa-1",
      author: "Aluno de Engenharia Mecânica",
      detail: "Universidade federal",
      text: "Eu sabia a fórmula mas travava na questão. Ver a resolução inteira, sem pular passagem, foi o que me fez ganhar velocidade.",
      sample: true,
    },
    {
      id: "d-exa-2",
      author: "Aluna de Arquitetura",
      detail: "Turma 2026",
      text: "Geometria espacial era meu pesadelo. As listas em três níveis me deram confiança para chegar nas questões difíceis.",
      sample: true,
    },
  ],
  plans: [
    { id: "mensal", name: "Mensal", months: 1, monthlyCents: 16990, pitch: "Para começar agora e testar o ritmo.", includes: ["Todas as videoaulas do curso", "Listas em três níveis", "Exercícios com correção na hora"], sample: true },
    { id: "semestral", name: "Semestral", months: 6, monthlyCents: 13490, pitch: "Um semestre inteiro de preparação.", includes: ["Tudo do mensal", "Simulados mensais", "Certificado de horas"], recommended: true, sample: true },
    { id: "anual", name: "Anual", months: 12, monthlyCents: 10990, pitch: "Do primeiro dia de aula até a prova.", includes: ["Tudo do semestral", "Plantão de dúvidas semanal", "Plano de estudos até o ENEM"], sample: true },
  ],
  faq: [
    {
      q: "Preciso saber Matemática básica para começar?",
      a: "Não. O primeiro módulo revisa frações, porcentagem e equações do 1º grau. Quem já domina pode pular direto para Funções.",
    },
    ...commonFaq,
  ],
  whatsapp: "Olá! Vim pelo site e quero saber mais sobre o curso de Exatas.",
};

/* ---------------------------------------------------------------------------------------------
   HUMANAS
--------------------------------------------------------------------------------------------- */
const humanas: Course = {
  id: "humanas",
  name: "Humanas",
  short: "Humanas",
  brand: "Nome a definir",
  brandPending: true,
  color: "#b0412b",
  deep: "#4a1a10",
  promise: "Direito, Psicologia, Jornalismo, Relações Internacionais.",
  heroTitle: "Ler o mundo antes de escrever sobre ele",
  heroLead:
    "História, Geografia, Filosofia, Sociologia e Redação em aulas que conectam o fato ao mapa e à manchete: o repertório que a redação e as provas de Direito pedem.",
  careers: ["Direito", "Psicologia", "Jornalismo", "História", "Relações Internacionais", "Ciências Sociais"],
  images: {
    hero: "/fotos/mapa-mundi.jpg",
    heroAlt: "Mapa-múndi antigo em dois hemisférios, em papel envelhecido",
    second: "/fotos/livros.jpg",
    secondAlt: "Fileira de livros antigos com lombadas gastas",
    third: "/fotos/busto.jpg",
    thirdAlt: "Busto de mármore de um jovem da Antiguidade clássica",
  },
  video: { src: "/videos/terra.mp4", poster: "/videos/terra.jpg" },
  approvedMatch: { exact: ["Direito", "História", "Jornalismo", "Ciências Sociais", "Gastronomia"] },
  method: [
    {
      title: "Fato, mapa e manchete",
      text: "Cada aula de História liga o acontecimento a um mapa e a um tema atual. É assim que o ENEM pergunta.",
    },
    {
      title: "Repertório pronto para a redação",
      text: "Filósofos, dados e leis organizados por tema, para você citar com segurança na competência 2.",
    },
    {
      title: "Leitura de texto e de imagem",
      text: "Charges, gráficos e fontes históricas lidos em aula, porque metade da prova de Humanas é interpretação.",
    },
    {
      title: "Redação toda semana",
      text: "Um tema por semana, com modelo comentado e os erros que custam mais pontos.",
    },
  ],
  subjects: [
    {
      id: "hum-historia",
      name: "História",
      modules: [
        {
          id: "hum-brasil",
          title: "História do Brasil",
          lessons: [
            {
              id: "hum-l1",
              title: "Era Vargas: do tenentismo ao Estado Novo",
              minutes: 34,
              free: true,
              summary: "Revolução de 1930, CLT e propaganda: o período mais cobrado de História do Brasil no ENEM.",
              materials: [{ name: "Linha do tempo da Era Vargas", kind: "PDF", pages: 3 }],
              exercises: [
                {
                  id: "hum-l1-q1",
                  prompt: "A Consolidação das Leis do Trabalho (CLT) foi promulgada durante:",
                  choices: [
                    { id: "a", text: "a República Velha" },
                    { id: "b", text: "o Estado Novo" },
                    { id: "c", text: "o governo de Juscelino Kubitschek" },
                    { id: "d", text: "a Ditadura Militar" },
                  ],
                  answer: "b",
                  explanation: "A CLT é de 1943, em pleno Estado Novo (1937–1945). Ela reuniu a legislação trabalhista criada desde 1930.",
                },
                {
                  id: "hum-l1-q2",
                  prompt: "O Estado Novo se caracterizou por:",
                  choices: [
                    { id: "a", text: "eleições diretas e liberdade partidária" },
                    { id: "b", text: "centralização do poder, censura e propaganda oficial" },
                    { id: "c", text: "parlamentarismo e descentralização" },
                    { id: "d", text: "política do café com leite" },
                  ],
                  answer: "b",
                  explanation: "Com a Constituição de 1937, Vargas fechou o Congresso, extinguiu partidos e criou o DIP, responsável pela censura e pela propaganda.",
                },
              ],
            },
            { id: "hum-l2", title: "Brasil Colônia e o ciclo do açúcar", minutes: 30, summary: "Capitanias, engenhos e a escravidão que estruturou a economia colonial." },
            { id: "hum-l3", title: "Ditadura Militar e redemocratização", minutes: 36, summary: "Do golpe de 1964 à Constituição de 1988." },
          ],
          exercises: [
            {
              id: "hum-br-b1",
              prompt: "A Constituição brasileira atual, chamada de 'Constituição Cidadã', é de:",
              choices: [
                { id: "a", text: "1946" },
                { id: "b", text: "1967" },
                { id: "c", text: "1988" },
                { id: "d", text: "1994" },
              ],
              answer: "c",
              explanation: "Promulgada em 5 de outubro de 1988, marcou o fim da transição democrática.",
            },
          ],
        },
        {
          id: "hum-geral",
          title: "História geral",
          lessons: [
            { id: "hum-l4", title: "Revolução Francesa", minutes: 32, summary: "Estados Gerais, Terror e o legado dos direitos do homem." },
            { id: "hum-l5", title: "Guerra Fria", minutes: 29, summary: "Bipolaridade, corrida armamentista e a queda do Muro." },
          ],
          exercises: [
            {
              id: "hum-ge-b1",
              prompt: "A queda do Muro de Berlim ocorreu em:",
              choices: [
                { id: "a", text: "1961" },
                { id: "b", text: "1975" },
                { id: "c", text: "1989" },
                { id: "d", text: "1991" },
              ],
              answer: "c",
              explanation: "O Muro caiu em novembro de 1989; a URSS se dissolveu em 1991.",
            },
          ],
        },
      ],
    },
    {
      id: "hum-geografia",
      name: "Geografia",
      modules: [
        {
          id: "hum-geo",
          title: "Geografia humana",
          lessons: [
            {
              id: "hum-l6",
              title: "Urbanização: o mundo visto à noite",
              minutes: 27,
              free: true,
              summary: "As luzes do planeta contam onde vivemos: metrópoles, megalópoles e a urbanização brasileira.",
              materials: [{ name: "Mapa: redes urbanas no Brasil", kind: "Mapa mental", pages: 1 }],
              exercises: [
                {
                  id: "hum-l6-q1",
                  prompt: "A conurbação é o processo em que:",
                  choices: [
                    { id: "a", text: "a população rural supera a urbana" },
                    { id: "b", text: "cidades vizinhas crescem até se unir fisicamente" },
                    { id: "c", text: "uma cidade perde população para o campo" },
                    { id: "d", text: "o centro da cidade se esvazia à noite" },
                  ],
                  answer: "b",
                  explanation: "Na conurbação, as manchas urbanas de municípios vizinhos se encontram e passam a funcionar como uma só área contínua.",
                },
              ],
            },
            { id: "hum-l7", title: "Globalização e blocos econômicos", minutes: 31, summary: "Mercosul, União Europeia e as redes que encurtam o mundo." },
            { id: "hum-l8", title: "Questão agrária no Brasil", minutes: 28, summary: "Concentração fundiária, agronegócio e reforma agrária." },
          ],
          exercises: [
            {
              id: "hum-geo-b1",
              prompt: "O Mercosul foi criado pelo Tratado de:",
              choices: [
                { id: "a", text: "Tordesilhas" },
                { id: "b", text: "Assunção" },
                { id: "c", text: "Versalhes" },
                { id: "d", text: "Maastricht" },
              ],
              answer: "b",
              explanation: "O Tratado de Assunção (1991) criou o Mercosul. Maastricht (1992) é o da União Europeia.",
            },
          ],
        },
      ],
    },
    {
      id: "hum-filosofia",
      name: "Filosofia e Sociologia",
      modules: [
        {
          id: "hum-filo",
          title: "Pensadores que caem na prova",
          lessons: [
            { id: "hum-l9", title: "Platão e Aristóteles", minutes: 26, summary: "O mundo das ideias, a ética e a política na Grécia antiga." },
            { id: "hum-l10", title: "Contratualistas: Hobbes, Locke e Rousseau", minutes: 33, summary: "Estado de natureza e contrato social, lado a lado." },
            { id: "hum-l11", title: "Durkheim, Weber e Marx", minutes: 35, summary: "Os três clássicos da Sociologia em uma aula." },
          ],
          exercises: [
            {
              id: "hum-filo-b1",
              prompt: "Para Hobbes, no estado de natureza os homens vivem em:",
              choices: [
                { id: "a", text: "harmonia e bondade natural" },
                { id: "b", text: "guerra de todos contra todos" },
                { id: "c", text: "propriedade coletiva" },
                { id: "d", text: "obediência a um rei divino" },
              ],
              answer: "b",
              explanation: "Hobbes descreve o estado de natureza como 'guerra de todos contra todos'; por isso os homens aceitam um soberano forte (o Leviatã).",
            },
          ],
        },
      ],
    },
    {
      id: "hum-redacao",
      name: "Redação",
      modules: [
        {
          id: "hum-red",
          title: "Redação e repertório",
          lessons: [
            { id: "hum-l12", title: "Repertório sociocultural legitimado", minutes: 24, summary: "Como citar autor, lei e dado sem parecer decoreba." },
            { id: "hum-l13", title: "Argumentação em dois parágrafos", minutes: 29, summary: "Tópico frasal, desenvolvimento e fechamento que conversa com a tese." },
          ],
          exercises: [
            {
              id: "hum-red-b1",
              prompt: "Na redação do ENEM, o repertório sociocultural é avaliado principalmente na competência:",
              choices: [
                { id: "a", text: "1" },
                { id: "b", text: "2" },
                { id: "c", text: "4" },
                { id: "d", text: "5" },
              ],
              answer: "b",
              explanation: "A competência 2 avalia a compreensão do tema e o uso de repertório de outras áreas do conhecimento.",
            },
          ],
        },
      ],
    },
  ],
  teachers: [
    { id: "t-hum-1", name: "Marina Albuquerque", subject: "História", bio: "Historiadora. Leva fontes de época para dentro de cada aula.", sample: true },
    { id: "t-hum-2", name: "Tiago Fontes", subject: "Geografia", bio: "Geógrafo. Explica o mundo a partir de mapas e dados do IBGE.", sample: true },
    { id: "t-hum-3", name: "Júlia Navarro", subject: "Filosofia e Redação", bio: "Filósofa. Monta repertório de redação com os pensadores certos.", sample: true },
  ],
  testimonials: [
    {
      id: "d-hum-1",
      author: "Aluna de Direito",
      detail: "Universidade federal",
      text: "Eu tinha conteúdo mas não sabia usar na redação. O repertório organizado por tema me deu segurança para argumentar.",
      sample: true,
    },
    {
      id: "d-hum-2",
      author: "Aluno de Jornalismo",
      detail: "Turma 2025",
      text: "As aulas de História com mapa e manchete atual fizeram a matéria finalmente ter sentido para mim.",
      sample: true,
    },
  ],
  plans: [
    { id: "mensal", name: "Mensal", months: 1, monthlyCents: 14990, pitch: "Para começar agora e testar o ritmo.", includes: ["Todas as videoaulas do curso", "Material em PDF", "Exercícios com correção na hora"], sample: true },
    { id: "semestral", name: "Semestral", months: 6, monthlyCents: 11990, pitch: "Um semestre inteiro de preparação.", includes: ["Tudo do mensal", "Tema de redação semanal", "Certificado de horas"], recommended: true, sample: true },
    { id: "anual", name: "Anual", months: 12, monthlyCents: 9990, pitch: "Do primeiro dia de aula até a prova.", includes: ["Tudo do semestral", "Correção de 2 redações por mês", "Plano de estudos até o ENEM"], sample: true },
  ],
  faq: [
    {
      q: "O curso de Humanas tem redação?",
      a: "Tem, e é uma das matérias principais: temas semanais, modelos comentados e, no plano anual, correção individual de duas redações por mês.",
    },
    ...commonFaq,
  ],
  whatsapp: "Olá! Vim pelo site e quero saber mais sobre o curso de Humanas.",
};

/** Ordem em que os cursos aparecem (entrada, menu, home). */
export const courses: Course[] = [biomedicas, exatas, humanas];
export const courseIds = courses.map((c) => c.id);

export function getCourse(id: string | null | undefined): Course | undefined {
  return courses.find((c) => c.id === id);
}

/** O curso de graduação (como publicado no Instagram) pertence a este curso preparatório? */
export function belongsTo(course: Course, graduation: string): boolean {
  const { exact, prefix = [] } = course.approvedMatch;
  return exact.includes(graduation) || prefix.some((p) => graduation.startsWith(p));
}

/** Curso preparatório de uma aprovação (Biomédicas, Exatas ou Humanas). */
export const courseOfApproval = (graduation: string): CourseId | null => courses.find((c) => belongsTo(c, graduation))?.id ?? null;

export const isCourseId = (id: unknown): id is CourseId => typeof id === "string" && courseIds.includes(id as CourseId);

/** "SAPIENS Biomédicas" para o SAPIENS; os outros cursos aparecem só pela área até ganharem nome. */
export const courseLabel = (c: Pick<Course, "name" | "brand" | "brandPending">) =>
  c.brandPending ? c.name : `${c.brand} ${c.name}`;
