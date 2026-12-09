import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StudentCourse } from "@/components/demo/areas/Student";
import { demoCourses } from "@/lib/demo/catalog";

export const metadata = { title: "Curso (demonstração)" };

async function Course({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = (await demoCourses()).find((c) => c.slug === slug);
  if (!course) notFound();
  return <StudentCourse course={course} />;
}

export default function Page({ params }: PageProps<"/demo/aluno/curso/[slug]">) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Carregando...</p>}>
      <Course params={params as Promise<{ slug: string }>} />
    </Suspense>
  );
}
