import { StudentHome } from "@/components/demo/areas/Student";
import { demoCourses } from "@/lib/demo/catalog";

export const metadata = { title: "Meus cursos (demonstração)" };

export default async function Page() {
  return <StudentHome courses={await demoCourses()} />;
}
