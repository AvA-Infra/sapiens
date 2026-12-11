import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

/**
 * Porta da frente da plataforma. Em cada navegação da área logada confere, no banco (pism_estado_sessao):
 *  - login válido (JWT) — sem login, vai para /entrar;
 *  - conta bloqueada — sai e avisa;
 *  - sessão única do aluno — se a conta foi aberta em outro aparelho, esta sessão cai;
 *    se o login ainda espera a confirmação de troca de aparelho, vai para /entrar/dispositivo;
 *  - validade do acesso — vencido ou ainda sem acesso, vai para /aluno/acesso-vencido;
 *  - papel — aluno não entra no /painel; professor e admin vão para o /painel.
 * O servidor confere o papel de novo em cada página (lib/auth.ts) e o RLS protege os dados.
 */

type Estado = {
  papel: "aluno" | "professor" | "admin" | null;
  bloqueado?: boolean;
  sessao?: "ok" | "pendente" | "encerrada";
  acesso?: "ok" | "sem_acesso" | "bloqueado" | "vencido" | "nao_iniciado";
};

const TOUCH_COOKIE = "pism_toque";
const under = (p: string, base: string) => p === base || p.startsWith(`${base}/`);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const area = under(pathname, "/aluno") ? "aluno" : under(pathname, "/painel") ? "painel" : null;
  const isDeviceScreen = pathname === "/entrar/dispositivo";

  if (!isSupabaseConfigured) {
    return area || isDeviceScreen ? NextResponse.redirect(new URL("/entrar", request.url)) : NextResponse.next();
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

  /** Redireciona levando junto os cookies que o Supabase acabou de renovar ou apagar. */
  const go = (path: string) => {
    const r = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  // getClaims valida o JWT e renova a sessão quando preciso.
  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims?.sub);

  if (!loggedIn) {
    if (area) return go(`/entrar?next=${encodeURIComponent(pathname)}`);
    if (isDeviceScreen) return go("/entrar");
    return response;
  }

  const { data: raw } = await supabase.rpc("pism_estado_sessao");
  const estado = (raw ?? { papel: null }) as Estado;
  const home = estado.papel === "aluno" ? "/aluno" : "/painel";

  if (!estado.papel) {
    await supabase.auth.signOut({ scope: "local" });
    return area ? go("/entrar") : response;
  }
  if (estado.bloqueado || estado.acesso === "bloqueado") {
    await supabase.auth.signOut({ scope: "local" });
    return go("/entrar?motivo=bloqueado");
  }
  if (estado.sessao === "encerrada") {
    await supabase.auth.signOut({ scope: "local" });
    return go("/entrar?motivo=outro-dispositivo");
  }
  if (estado.sessao === "pendente") {
    return isDeviceScreen ? response : area ? go("/entrar/dispositivo") : response;
  }

  // Sessão em ordem.
  // /ativar não redireciona: a página mostra "Você já está logado" com as opções de ir à plataforma ou sair.
  if (isDeviceScreen || pathname === "/entrar") return go(home);
  if (area === "painel" && estado.papel === "aluno") return go("/aluno");
  if (area === "aluno" && estado.papel !== "aluno") return go("/painel");

  if (area === "aluno") {
    const expiredScreen = pathname === "/aluno/acesso-vencido";
    if (estado.acesso !== "ok" && !expiredScreen) return go("/aluno/acesso-vencido");
    if (estado.acesso === "ok" && expiredScreen) return go("/aluno");
  }

  // "Último acesso" da sessão, no máximo a cada 5 minutos (para o admin e o relatório de inativos).
  if (area && !request.cookies.get(TOUCH_COOKIE)) {
    await supabase.rpc("pism_tocar_sessao");
    response.cookies.set(TOUCH_COOKIE, "1", { maxAge: 300, httpOnly: true, sameSite: "lax", path: "/" });
  }
  return response;
}

export const config = {
  // Só onde há sessão envolvida; páginas públicas ficam fora e continuam estáticas.
  matcher: ["/aluno/:path*", "/painel/:path*", "/entrar", "/entrar/dispositivo", "/ativar", "/nova-senha", "/auth/:path*"],
};
