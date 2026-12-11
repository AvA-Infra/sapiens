import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, FileText, MessageSquareReply } from "lucide-react";
import { AskForm } from "@/components/aluno/AskForm";
import { LessonPlayer } from "@/components/aluno/LessonPlayer";
import { DisciplinePill, ExampleTag } from "@/components/app/ui";
import { fmtDateTime, getStaffNames, getStudent } from "@/lib/pism/aluno";
import type { VideoProvider } from "@/lib/pism/video";
import { isStored, resolveMedia } from "@/lib/pism/storage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Aula" };

type Aula = {
  id: string;
  titulo: string;
  descricao: string | null;
  video_provedor: VideoProvider;
  video_ref: string | null;
  duracao_seg: number | null;
  is_demo: boolean;
  assunto_id: string;
  live_id: string | null;
  assuntos: { titulo: string; modulo: number; disciplinas: { id: string; nome: string; cor: string } };
};

export default async function AulaPage({ params }: PageProps<"/aluno/aulas/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { user } = await getStudent();
  const supabase = await createClient();

  const { data } = await supabase
    .from("aulas")
    .select("id, titulo, descricao, video_provedor, video_ref, duracao_seg, is_demo, assunto_id, live_id, assuntos(titulo, modulo, disciplinas(id, nome, cor))")
    .eq("id", id)
    .eq("publicada", true)
    .maybeSingle();
  const aula = data as unknown as Aula | null;
  if (!aula) notFound();

  const [materiais, progresso, notas, duvidas, irmas, equipe] = await Promise.all([
    supabase.from("aula_materiais").select("id, nome, url").eq("aula_id", id).order("ordem"),
    supabase.from("aula_progresso").select("posicao_seg, concluida").eq("user_id", user.id).eq("aula_id", id).maybeSingle(),
    supabase.from("aula_anotacoes").select("id, tempo_seg, texto, criado_em").eq("user_id", user.id).eq("aula_id", id).order("tempo_seg"),
    supabase.from("aula_duvidas").select("id, texto, criado_em, resposta, respondida_por, respondida_em, user_id").eq("aula_id", id).order("criado_em", { ascending: false }).limit(30),
    supabase.from("aulas").select("id, titulo, ordem").eq("assunto_id", aula.assunto_id).eq("publicada", true).order("ordem"),
    getStaffNames(),
  ]);

  // Arquivos enviados pela plataforma: URL assinada de curta duração (só depois do RLS liberar a aula).
  const [videoSrc, mats] = await Promise.all([
    // Vídeo enviado: sempre pela rota que confere o acesso a cada pedido.
    Promise.resolve(aula.video_provedor === "arquivo" && isStored(aula.video_ref) ? `/api/aula-video/${aula.id}` : aula.video_ref),
    Promise.all((materiais.data ?? []).map(async (m) => ({ ...m, url: await resolveMedia(m.url) }))),
  ]);

  const lista = irmas.data ?? [];
  const idx = lista.findIndex((a) => a.id === id);
  const prev = idx > 0 ? lista[idx - 1] : null;
  const next = idx >= 0 && idx < lista.length - 1 ? lista[idx + 1] : null;
  const p = progresso.data;
  const startAt = p && !p.concluida ? p.posicao_seg : 0;

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/aluno/aulas?modulo=${aula.assuntos.modulo}`} className="mb-2 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> Aulas
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <DisciplinePill nome={aula.assuntos.disciplinas.nome} cor={aula.assuntos.disciplinas.cor} />
          <span className="text-sm text-ink-soft">{aula.assuntos.titulo}</span>
          {aula.is_demo ? <ExampleTag /> : null}
          {aula.live_id ? <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950/50 dark:text-red-200">Gravação de aula ao vivo</span> : null}
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">{aula.titulo}</h1>
      </div>

      <LessonPlayer
        aula={{ id: aula.id, titulo: aula.titulo, provedor: aula.video_provedor, ref: videoSrc, duracao_seg: aula.duracao_seg }}
        startAt={startAt}
        concluida={Boolean(p?.concluida)}
        watermark={user.email}
        notes={notas.data ?? []}
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          {aula.descricao ? <p className="max-w-3xl whitespace-pre-line text-ink">{aula.descricao}</p> : null}

          <section aria-labelledby="duvidas" className="space-y-4">
            <h2 id="duvidas" className="font-display text-xl font-bold text-navy-900">
              Dúvidas da aula
            </h2>
            <AskForm aulaId={aula.id} />
            {(duvidas.data ?? []).length ? (
              <ul className="space-y-3">
                {(duvidas.data ?? []).map((d) => (
                  <li key={d.id} className="rounded-card border border-line p-4">
                    <p className="text-sm text-ink-soft">
                      {d.user_id === user.id ? "Você" : "Colega da turma"} · {fmtDateTime(d.criado_em)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-ink">{d.texto}</p>
                    {d.resposta ? (
                      <div className="mt-3 rounded-xl bg-tint p-3">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-brand">
                          <MessageSquareReply className="size-4" aria-hidden /> {equipe.get(d.respondida_por ?? "") ?? "Professor"}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-ink">{d.resposta}</p>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm font-medium text-ink-soft">Aguardando resposta do professor.</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </div>

        <aside className="space-y-6">
          {mats.length ? (
            <section aria-labelledby="materiais">
              <h2 id="materiais" className="font-display text-lg font-bold text-navy-900">
                Materiais
              </h2>
              <ul className="mt-2 space-y-2">
                {mats.filter((m) => m.url).map((m) => (
                  <li key={m.id}>
                    <a href={m.url!} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-3 p-3 font-semibold text-ink hover:border-primary">
                      <FileText className="size-5 shrink-0 text-primary" aria-hidden /> <span className="min-w-0 truncate">{m.nome}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <nav aria-label="Outras aulas do assunto" className="grid gap-2">
            {prev ? (
              <Link href={`/aluno/aulas/${prev.id}`} className="card flex items-center gap-3 p-3 hover:border-primary">
                <ArrowLeft className="size-5 shrink-0 text-ink-soft" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-ink-soft">Anterior</span>
                  <span className="block truncate font-semibold text-ink">{prev.titulo}</span>
                </span>
              </Link>
            ) : null}
            {next ? (
              <Link href={`/aluno/aulas/${next.id}`} className="card flex items-center gap-3 p-3 hover:border-primary">
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-ink-soft">Próxima</span>
                  <span className="block truncate font-semibold text-ink">{next.titulo}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden />
              </Link>
            ) : null}
          </nav>
        </aside>
      </div>
    </div>
  );
}
