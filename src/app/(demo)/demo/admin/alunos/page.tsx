import { AdminStudents } from "@/components/demo/areas/School";
import { demoCourses } from "@/lib/demo/catalog";

export const metadata = { title: "Alunos e matrículas (demonstração)" };

export default async function Page() {
  return <AdminStudents courses={await demoCourses()} />;
}
