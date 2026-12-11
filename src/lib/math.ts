import katex from "katex";

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * Texto de questão → HTML seguro. Fórmulas entre $...$ (na linha) ou $$...$$ (em destaque) viram KaTeX;
 * o resto é texto puro escapado (sem HTML do autor), com quebras de linha e **negrito**.
 * Use \$ para um cifrão literal (ex.: "custa \$ 5").
 */
export function renderMath(text: string | null | undefined): string {
  if (!text) return "";
  const parts = text.replace(/\\\$/g, "\u0000").split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  return parts
    .map((p) => {
      if (p.startsWith("$$") && p.endsWith("$$") && p.length > 4) {
        return katex.renderToString(p.slice(2, -2).replace(/\u0000/g, "\\$"), { displayMode: true, throwOnError: false, strict: "ignore", output: "html" });
      }
      if (p.startsWith("$") && p.endsWith("$") && p.length > 2) {
        return katex.renderToString(p.slice(1, -1).replace(/\u0000/g, "\\$"), { throwOnError: false, strict: "ignore", output: "html" });
      }
      return escapeHtml(p.replace(/\u0000/g, "$"))
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\r?\n/g, "<br />");
    })
    .join("");
}
