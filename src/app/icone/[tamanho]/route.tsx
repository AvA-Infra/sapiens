import { brandIcon } from "@/lib/brand-icon";

/** Ícones PNG do PWA (manifest): /icone/192, /icone/512 e /icone/512-maskable. */
export function generateStaticParams() {
  return [{ tamanho: "192" }, { tamanho: "512" }, { tamanho: "512-maskable" }];
}

export async function GET(_req: Request, { params }: RouteContext<"/icone/[tamanho]">) {
  const { tamanho } = await params;
  const [n, kind] = tamanho.split("-");
  const size = n === "512" ? 512 : 192;
  return brandIcon(size, kind === "maskable");
}
