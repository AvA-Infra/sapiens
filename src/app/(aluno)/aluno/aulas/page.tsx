import type { Metadata } from "next";
import { Catalog } from "@/components/student/Catalog";

export const metadata: Metadata = { title: "Aulas" };

export default function AulasPage() {
  return <Catalog />;
}
