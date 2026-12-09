import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPrototype } from "@/lib/prototype";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Catálogo público: cursos publicados (ou esgotados) para a home, /cursos e a página de venda.
 * Lido no servidor com a service_role e colunas explícitas (só dados públicos de venda), com cache
 * marcado com a tag "cursos": o painel invalida ao salvar e o webhook ao mudar as vagas.
 */
import type { CatalogCourse } from "./catalog-shared";

export * from "./catalog-shared";

const COLUMNS =
  "id, slug, title, kind, status, short_description, long_description, audience, includes, schedule, access_months, " +
  "price_cents, promo_price_cents, max_installments, seats_total, seats_taken, featured, approved_area, faq, thumbnail_url, " +
  "course_teachers(profiles(nome))";

type Raw = Omit<CatalogCourse, "teachers" | "faq"> & {
  faq: unknown;
  course_teachers: { profiles: { nome: string } | { nome: string }[] | null }[] | null;
};

function normalize(r: Raw): CatalogCourse {
  const { course_teachers, faq, ...rest } = r;
  const teachers = (course_teachers ?? [])
    .map((t) => (Array.isArray(t.profiles) ? t.profiles[0]?.nome : t.profiles?.nome))
    .filter((n): n is string => Boolean(n));
  const cleanFaq = Array.isArray(faq)
    ? (faq as { q?: unknown; a?: unknown }[])
        .filter((f) => typeof f?.q === "string" && typeof f?.a === "string")
        .map((f) => ({ q: f.q as string, a: f.a as string }))
    : [];
  return { ...rest, includes: rest.includes ?? [], teachers, faq: cleanFaq };
}

/** Todos os cursos à venda, na ordem definida pelo admin. Vazio se o banco não estiver configurado. */
export async function getCatalog(): Promise<CatalogCourse[]> {
  "use cache";
  cacheTag("cursos");
  cacheLife("hours");
  if (isPrototype || (process.env.CATALOG_FIXTURE === "1" && process.env.VERCEL_ENV !== "production")) {
    return (await import("./catalog-fixture")).catalogFixture;
  }
  if (!isSupabaseConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  try {
    const { data, error } = await createAdminClient()
      .from("courses")
      .select(COLUMNS)
      .in("status", ["publicado", "esgotado"])
      .order("sort_order")
      .order("title");
    if (error) {
      // Ex.: migração 0003 ainda não aplicada. O site segue sem a vitrine.
      console.warn("[catálogo] indisponível:", error.message);
      return [];
    }
    return ((data ?? []) as unknown as Raw[]).map(normalize);
  } catch (e) {
    console.warn("[catálogo] indisponível:", e instanceof Error ? e.message : e);
    return [];
  }
}

export async function getCatalogCourse(slug: string): Promise<CatalogCourse | null> {
  return (await getCatalog()).find((c) => c.slug === slug) ?? null;
}
