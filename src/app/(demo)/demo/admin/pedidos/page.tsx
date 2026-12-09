import { AdminOrders } from "@/components/demo/areas/School";
import { demoCourses } from "@/lib/demo/catalog";

export const metadata = { title: "Pedidos (demonstração)" };

export default async function Page() {
  return <AdminOrders courses={await demoCourses()} />;
}
