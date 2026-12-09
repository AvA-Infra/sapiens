import "server-only";
import { getCatalog } from "@/lib/catalog";
import { toCheckoutCourse } from "@/lib/demo/course";

/** Cursos do catálogo no formato das telas de demonstração. */
export async function demoCourses() {
  return (await getCatalog()).map(toCheckoutCourse);
}
