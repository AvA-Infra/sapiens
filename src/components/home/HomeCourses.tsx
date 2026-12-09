import { CourseCard } from "@/components/courses/CourseCard";
import { Section, SectionHeader } from "@/components/ui/Section";
import { getCatalog } from "@/lib/catalog";

/**
 * Home: "Escolha seu curso", logo depois do hero. Destaques primeiro, até 3 cartões; o resto fica em /cursos.
 * Sem cursos publicados (ou banco fora do ar), a seção simplesmente não aparece.
 */
export async function HomeCourses() {
  const all = await getCatalog();
  if (all.length === 0) return null;
  const courses = [...all].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3);

  return (
    <Section labelledBy="escolha-curso" bordered>
      <SectionHeader
        id="escolha-curso"
        title="Escolha seu curso"
        intro="Matrícula online: pague com Pix, cartão parcelado ou boleto e o acesso é liberado assim que o pagamento é confirmado."
        action={all.length > 3 ? { href: "/cursos", label: `Ver os ${all.length} cursos` } : { href: "/cursos", label: "Comparar os cursos" }}
        className="mb-12"
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <li key={c.id}>
            <CourseCard course={c} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
