import "server-only";
import { brand } from "@/config/brand";
import { site } from "@/config/site";
import { createAdminClient } from "@/lib/supabase/admin";

export type Notice = { tipo: string; titulo: string; corpo?: string; link?: string; email?: boolean };

/**
 * Notifica alunos: sempre no sino da plataforma; por e-mail quando RESEND_API_KEY e EMAIL_FROM (ex.: "Aprovação PISM <avisos@seudominio>") estiverem configurados
 * (e `email` não for false). Push no celular: a tabela push_inscricoes já existe; o envio entra quando
 * as chaves VAPID forem criadas (ver docs/PLANO-PISM.md). Nunca derruba a ação que chamou.
 */
export async function notify(userIds: string[], n: Notice) {
  const ids = [...new Set(userIds)].filter(Boolean);
  if (!ids.length) return;
  try {
    const admin = createAdminClient();
    await admin.from("notificacoes").insert(ids.map((user_id) => ({ user_id, tipo: n.tipo, titulo: n.titulo, corpo: n.corpo ?? null, link: n.link ?? null })));
    if (n.email !== false && process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      const { data } = await admin.from("profiles").select("id, is_demo").in("id", ids);
      const reais = new Set((data ?? []).filter((p) => !p.is_demo).map((p) => p.id));
      for (const id of ids.filter((x) => reais.has(x)).slice(0, 200)) {
        const { data: u } = await admin.auth.admin.getUserById(id);
        if (u.user?.email) await sendEmail(u.user.email, n);
      }
    }
  } catch (e) {
    console.error("[notificar]", n.tipo, e);
  }
}

async function sendEmail(to: string, n: Notice) {
  const link = n.link ? `${site.url}${n.link}` : site.url;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;color:#0f1b2d">
<p style="font-weight:800;color:#1f4fbf;letter-spacing:.04em">${brand.name.toUpperCase()}</p>
<h1 style="font-size:20px">${escape(n.titulo)}</h1>${n.corpo ? `<p>${escape(n.corpo)}</p>` : ""}
<p><a href="${link}" style="display:inline-block;background:#1f4fbf;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">Abrir na plataforma</a></p>
<p style="font-size:12px;color:#5b6b80">Você recebe este e-mail porque é aluno(a) do ${brand.name}.</p></div>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject: n.titulo, html }),
  }).catch(() => {});
}

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Alunos ativos de uma turma (ou de todas). */
export async function studentsOf(turmaIds: string[] | null) {
  const admin = createAdminClient();
  let q = admin.from("acessos").select("user_id").eq("status", "ativo").not("user_id", "is", null);
  if (turmaIds) q = q.in("turma_id", turmaIds.length ? turmaIds : ["00000000-0000-0000-0000-000000000000"]);
  const { data } = await q;
  return (data ?? []).map((a) => a.user_id as string);
}

/** Equipe responsável por uma disciplina: professores com permissão nela e a administração. */
export async function staffFor(disciplinaId: string | null) {
  const admin = createAdminClient();
  const [{ data: admins }, { data: profs }] = await Promise.all([
    admin.from("profiles").select("id").eq("role", "admin"),
    disciplinaId ? admin.from("professor_disciplinas").select("professor_id").eq("disciplina_id", disciplinaId) : Promise.resolve({ data: [] as { professor_id: string }[] }),
  ]);
  return [...(admins ?? []).map((a) => a.id as string), ...(profs ?? []).map((p) => p.professor_id)];
}
