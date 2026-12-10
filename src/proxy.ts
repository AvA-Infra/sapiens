import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/demo/mode";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

/** Áreas que exigem login. O papel (aluno/admin) é checado no servidor, em lib/auth.ts, e pelo RLS. */
const PROTECTED = ["/aluno", "/admin"];

/** Cookie gravado pela demonstração (src/lib/school/store.ts): "ativa:<curso>" ou "pendente:<curso>". */
const ACCESS_COOKIE = "sapiens-acesso";

const isStudentArea = (p: string) => p === "/aluno" || (p.startsWith("/aluno/") && !p.startsWith("/aluno/curso/"));

/**
 * Área do aluno na DEMONSTRAÇÃO: sem login vai para /entrar; matrícula não paga volta para os planos
 * do curso; só "ativa" entra. A sessão mora no navegador, então isto é uma porta da frente, não um cofre:
 * no modo real quem decide é o Supabase (logo abaixo) e o RLS do banco.
 */
function demoGate(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const [status, course] = (request.cookies.get(ACCESS_COOKIE)?.value ?? "").split(":");
  if (status === "ativa") return NextResponse.next();
  if (status === "pendente" && course) {
    const url = new URL(`/${course}`, request.url);
    url.hash = "planos";
    return NextResponse.redirect(url);
  }
  const url = new URL("/entrar", request.url);
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsLogin = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isStudentArea(pathname) && (isDemoMode || !isSupabaseConfigured)) return demoGate(request);

  if (!isSupabaseConfigured) {
    // Sem Supabase não há login: manda para a página que explica o que falta configurar.
    if (needsLogin) return NextResponse.redirect(new URL("/entrar", request.url));
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getClaims valida o JWT e renova a sessão quando preciso.
  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims);

  if (needsLogin && !loggedIn) {
    const url = new URL("/entrar", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  // Logado, mas sem matrícula ativa: volta para os planos.
  if (loggedIn && isStudentArea(pathname)) {
    const { data: ativa } = await supabase.from("enrollments").select("id").eq("status", "ativa").limit(1);
    if (!ativa?.length) return NextResponse.redirect(new URL("/matricula", request.url));
  }
  if (loggedIn && (pathname === "/entrar" || pathname === "/cadastrar")) {
    return NextResponse.redirect(new URL("/aluno", request.url));
  }
  return response;
}

export const config = {
  // Só onde há sessão envolvida; páginas públicas ficam fora e continuam estáticas.
  matcher: ["/aluno/:path*", "/admin/:path*", "/entrar", "/cadastrar", "/nova-senha", "/auth/:path*"],
};
