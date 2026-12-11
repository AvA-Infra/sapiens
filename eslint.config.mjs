import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Páginas e rotas do App Router são Server Components dinâmicos, renderizados a cada acesso:
  // ler a hora (Date.now) ali é correto. A regra de pureza continua valendo para os componentes de cliente.
  {
    files: ["src/app/**/page.tsx", "src/app/**/layout.tsx", "src/app/**/route.ts"],
    rules: { "react-hooks/purity": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Skills de agentes instaladas (não fazem parte do site)
    ".agents/**",
    ".claude/**",
    ".gemini/**",
  ]),
]);

export default eslintConfig;
