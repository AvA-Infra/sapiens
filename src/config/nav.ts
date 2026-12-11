/** Menu principal do site público (navbar e gaveta do celular). */
export const nav = [
  { href: "/pism", label: "O PISM" },
  { href: "/#turmas", label: "Turmas" },
  { href: "/#plataforma", label: "Plataforma" },
  { href: "/quem-cursa-aprova", label: "Aprovados" },
  { href: "/calculadora-pism", label: "Calculadora" },
  { href: "/duvidas", label: "Dúvidas" },
];

/** Rodapé: tudo o que existe no site, em três grupos. */
export const footerNav = [
  {
    title: "PISM",
    links: [
      { href: "/pism", label: "Como funciona o PISM" },
      { href: "/calculadora-pism", label: "Calculadora PISM" },
      { href: "/#turmas", label: "Turmas" },
      { href: "/quem-cursa-aprova", label: "Aprovados" },
    ],
  },
  {
    title: "A escola",
    links: [
      { href: "/sobre", label: "Sobre" },
      { href: "/blog", label: "Blog" },
      { href: "/contato", label: "Contato" },
      { href: "/duvidas", label: "Dúvidas frequentes" },
    ],
  },
  {
    title: "Alunos",
    links: [
      { href: "/entrar", label: "Entrar" },
      { href: "/ativar", label: "Primeiro acesso (código)" },
      { href: "/aluno", label: "Plataforma" },
      { href: "/esqueci-senha", label: "Esqueci a senha" },
    ],
  },
];
