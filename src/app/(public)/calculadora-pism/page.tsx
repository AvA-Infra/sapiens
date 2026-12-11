import { PismCalculator } from "@/components/pism/PismCalculator";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { site } from "@/config/site";
import { getPismConfig } from "@/lib/pism/config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Calculadora PISM",
  description: `Calcule a sua pontuação no PISM da UFJF: coloque as notas dos Módulos I, II e III e veja a pontuação ponderada (pesos 2, 3 e 5). Estimativa gratuita do ${site.name}.`,
  path: "/calculadora-pism",
});

export default async function CalculadoraPage() {
  const config = await getPismConfig();
  return (
    <section aria-labelledby="calc-titulo" className="py-section">
      <BreadcrumbJsonLd items={[{ name: "Início", path: "/" }, { name: "Calculadora PISM", path: "/calculadora-pism" }]} />
      <div className="container-site">
        <p className="text-eyebrow text-brand">Estimativa gratuita</p>
        <h1 id="calc-titulo" className="mt-3 max-w-[18ch] text-display text-navy-900">
          Calculadora PISM
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-ink-soft">
          Digite a nota de cada módulo, real ou estimada. A conta usa os pesos do PISM: Módulo I vale 2, Módulo II vale 3 e Módulo III vale 5.
        </p>
        <PismCalculator max={config.calcMax} className="mt-12" />
      </div>
    </section>
  );
}
