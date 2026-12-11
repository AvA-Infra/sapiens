/** Menu principal (navbar e gaveta do celular). */
export const nav = [
  { href: "/", label: "Início" },
  { href: "/sobre", label: "Sobre" },
  { href: "/cursos", label: "Cursos" },
  { href: "/planos", label: "Planos" },
  { href: "/estrutura", label: "Estrutura" },
  { href: "/quem-cursa-aprova", label: "Quem cursa, aprova" },
  { href: "/blog", label: "Blog" },
  { href: "/contato", label: "Contato" },
];

/** Rodapé: tudo o que existe no site, em três grupos. */
export const footerNav = [
  {
    title: "Cursos",
    links: [
      { href: "/biomedicas", label: "Biomédicas" },
      { href: "/exatas", label: "Exatas" },
      { href: "/humanas", label: "Humanas" },
      { href: "/#comparar", label: "Comparar valores" },
    ],
  },
  {
    title: "O SAPIENS",
    links: [
      { href: "/quem-cursa-aprova", label: "Aprovados" },
      { href: "/blog", label: "Blog" },
      { href: "/sobre", label: "Sobre" },
      { href: "/contato", label: "Contato" },
    ],
  },
  {
    title: "Alunos",
    links: [
      { href: "/matricula", label: "Matrícula" },
      { href: "/entrar", label: "Entrar" },
      { href: "/aluno", label: "Área do aluno" },
      { href: "/duvidas", label: "Dúvidas frequentes" },
    ],
  },
];
