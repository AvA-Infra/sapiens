import { ProfessorStudents } from "@/components/demo/areas/School";
import { demoCourses } from "@/lib/demo/catalog";

export const metadata = { title: "Meus alunos (demonstração)" };

export default async function Page() {
  return <ProfessorStudents courses={await demoCourses()} />;
}
