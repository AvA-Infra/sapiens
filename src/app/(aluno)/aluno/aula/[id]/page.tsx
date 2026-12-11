import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/student/LessonView";
import { courses, findLesson, lessonsOf } from "@/lib/school/catalog";

// Páginas de aula geradas no build (uma por aula da configuração); qualquer outro id é 404.
export const instant = false;

export function generateStaticParams() {
  return courses.flatMap((c) => lessonsOf(c).map((l) => ({ id: l.id })));
}

export async function generateMetadata({ params }: PageProps<"/aluno/aula/[id]">): Promise<Metadata> {
  const { id } = await params;
  const found = findLesson(id);
  return { title: found ? found.lesson.title : "Aula" };
}

export default async function AulaPage({ params }: PageProps<"/aluno/aula/[id]">) {
  const { id } = await params;
  if (!findLesson(id)) notFound();
  return <LessonView id={id} />;
}
