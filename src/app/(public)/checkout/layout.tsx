import type { ReactNode } from "react";
import { FlaskConical } from "lucide-react";

/** Telas de compra: fora do Google. No protótipo, um aviso fixo deixa claro que nada é cobrado. */
export const metadata = { robots: { index: false, follow: false } };

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div role="note" className="border-b border-line bg-tint">
        <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-sm font-medium text-navy-900 sm:px-6 lg:px-8">
          <FlaskConical className="size-4 shrink-0 text-brand" aria-hidden />
          Demonstração da matrícula online: nenhum pagamento é cobrado e nenhum dado é salvo.
        </p>
      </div>
      {children}
    </>
  );
}
