import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, ExternalLink, FileText, PlayCircle } from "lucide-react";
import { LiveBadge } from "@/components/aluno/LiveBadge";
import { ZoomRoom } from "@/components/aluno/ZoomRoom";
import { DisciplinePill, PageTitle } from "@/components/app/ui";
import { Countdown } from "@/components/pism/Countdown";
import { Button } from "@/components/ui/Button";
import { fmtDateTime, getStaffNames, getStudent, LIVE_FIELDS, liveStatus, type Live } from "@/lib/pism/aluno";
import { googleCalendarUrl } from "@/lib/pism/agenda";
import { youtubeId } from "@/lib/pism/video";
import { ZOOM_SDK_VERSION, zoomEnabled } from "@/lib/pism/zoom";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Aula ao vivo" };

/** Link da reunião para abrir no app do Zoom (quando não há SDK, ou como alternativa). */
function zoomJoinUrl(l: { url: string | null; zoom_reuniao_id?: string | null; zoom_senha?: string | null }) {
  if (l.url) return l.url;
  if (!l.zoom_reuniao_id) return null;
  const q = l.zoom_senha ? `?pwd=${encodeURIComponent(l.zoom_senha)}` : "";
  return `https://zoom.us/j/${l.zoom_reuniao_id.replace(/\D/g, "")}${q}`;
}

export default async function LivePage({ params }: PageProps<"/aluno/ao-vivo/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  await getStudent();
  const supabase = await createClient();
  const { data } = await supabase.from("lives").select(`${LIVE_FIELDS}, zoom_reuniao_id, zoom_senha`).eq("id", id).maybeSingle();
  const live = data as unknown as (Live & { zoom_reuniao_id: string | null; zoom_senha: string | null }) | null;
  if (!live) notFound();
  const [equipe, gravacao] = await Promise.all([
    getStaffNames(),
    supabase.from("aulas").select("id").eq("live_id", id).eq("publicada", true).maybeSingle(),
  ]);

  const status = liveStatus(live);
  const fim = new Date(new Date(live.inicio).getTime() + live.duracao_min * 60_000).toISOString();
  const professor = live.professor_id ? equipe.get(live.professor_id) : null;
  const ytId = live.plataforma === "youtube" && live.url ? youtubeId(live.url) : null;

  return (
    <>
      <PageTitle
        back={{ href: "/aluno/ao-vivo", label: "Ao vivo" }}
        title={live.titulo}
        lead={
          <>
            {fmtDateTime(live.inicio)} · {live.duracao_min} min{professor ? ` · ${professor}` : ""}
          </>
        }
        actions={<LiveBadge inicio={live.inicio} duracao={live.duracao_min} refresh />}
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          {status === "agendada" ? (
            <div className="grid aspect-video place-items-center rounded-card bg-deep p-6 text-center text-on-deep">
              <div>
                <p className="font-display text-2xl font-bold">A sala abre 10 minutos antes</p>
                <Countdown target={live.inicio} label="Começa em" tone="deep" className="mt-5" />
              </div>
            </div>
          ) : status === "encerrada" ? (
            <div className="grid aspect-video place-items-center rounded-card bg-soft p-6 text-center">
              <div>
                <p className="font-display text-2xl font-bold text-navy-900">Esta aula já terminou</p>
                {gravacao.data ? (
                  <Button href={`/aluno/aulas/${gravacao.data.id}`} className="mt-5">
                    <PlayCircle className="size-5" aria-hidden /> Assistir a gravação
                  </Button>
                ) : live.gravacao_url ? (
                  <Button href={live.gravacao_url} className="mt-5">
                    <PlayCircle className="size-5" aria-hidden /> Assistir a gravação
                  </Button>
                ) : (
                  <p className="mt-2 text-ink-soft">A gravação aparece em Aulas assim que o professor publicar.</p>
                )}
              </div>
            </div>
          ) : live.plataforma === "zoom" && zoomEnabled() && live.zoom_reuniao_id ? (
            <ZoomRoom liveId={live.id} version={ZOOM_SDK_VERSION} fallbackUrl={zoomJoinUrl(live)} />
          ) : ytId ? (
            <div className="aspect-video overflow-hidden rounded-card bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&playsinline=1`}
                title={live.titulo}
                className="size-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="grid aspect-video place-items-center rounded-card bg-deep p-6 text-center text-on-deep">
              <div>
                <p className="font-display text-2xl font-bold">A aula está acontecendo agora</p>
                {zoomJoinUrl(live) ? (
                  <a
                    href={zoomJoinUrl(live)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-on-deep px-6 font-semibold text-deep"
                  >
                    Entrar na aula <ExternalLink className="size-4" aria-hidden />
                  </a>
                ) : (
                  <p className="mt-2 text-on-deep-soft">O link ainda não foi publicado. Aguarde alguns instantes e atualize a página.</p>
                )}
              </div>
            </div>
          )}
          {live.descricao ? <p className="mt-6 max-w-3xl whitespace-pre-line text-ink">{live.descricao}</p> : null}
        </div>

        <aside className="space-y-4">
          {live.disciplina ? <DisciplinePill nome={live.disciplina.nome} cor={live.disciplina.cor} /> : null}
          {live.material_url ? (
            <a href={live.material_url} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-3 p-4 font-semibold hover:border-primary">
              <FileText className="size-5 text-primary" aria-hidden /> Material da aula
            </a>
          ) : null}
          {status === "agendada" ? (
            <div className="grid gap-2">
              <a
                href={googleCalendarUrl({ titulo: live.titulo, inicio: live.inicio, fim, descricao: "Aula ao vivo do Aprovação PISM" })}
                target="_blank"
                rel="noopener noreferrer"
                className="card flex items-center gap-3 p-4 font-semibold hover:border-primary"
              >
                <CalendarPlus className="size-5 text-primary" aria-hidden /> Google Agenda
              </a>
              <a href={`/aluno/agenda/ics?live=${live.id}`} className="card flex items-center gap-3 p-4 font-semibold hover:border-primary">
                <CalendarPlus className="size-5 text-primary" aria-hidden /> Agenda do celular (.ics)
              </a>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}
