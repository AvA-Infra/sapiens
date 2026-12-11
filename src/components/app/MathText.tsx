import { renderMath } from "@/lib/math";
import { cn } from "@/lib/cn";

/** Texto com fórmulas (KaTeX), renderizado no servidor. Ver renderMath para a sintaxe. */
export function MathText({ text, className, as: Tag = "div" }: { text: string | null | undefined; className?: string; as?: "div" | "span" | "p" }) {
  return <Tag className={cn("math-text", className)} dangerouslySetInnerHTML={{ __html: renderMath(text) }} />;
}
