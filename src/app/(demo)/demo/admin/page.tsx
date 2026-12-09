import { AdminDashboard } from "@/components/demo/areas/School";
import { demoCourses } from "@/lib/demo/catalog";

export const metadata = { title: "Vendas (demonstração)" };

export default async function Page() {
  return <AdminDashboard courses={await demoCourses()} />;
}
