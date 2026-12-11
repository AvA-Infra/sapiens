/** Menu principal do site público (navbar e menu do celular). */
export const nav = [
  { href: "/pism", label: "O PISM" },
  { href: "/#turmas", label: "Turmas" },
  { href: "/calculadora-pism", label: "Calculadora" },
  { href: "/quem-cursa-aprova", label: "Aprovados" },
  { href: "/duvidas", label: "Dúvidas" },
  { href: "/contato", label: "Contato" },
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
      { href: "/ativar", label: "Ativar acesso" },
      { href: "/entrar", label: "Entrar" },
      { href: "/aluno", label: "Plataforma" },
      { href: "/esqueci-senha", label: "Esqueci a senha" },
    ],
  },
];
