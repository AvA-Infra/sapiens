import type { CSSProperties } from "react";
import { Quote } from "lucide-react";
import { Pending } from "@/components/ui/Section";
import type { Testimonial } from "@/config/content";

/**
 * Depoimentos em grade, com aspas grandes. Quando o depoimento tem `video`, o cartão mostra o vídeo
 * (sem baixar nada até a pessoa apertar play: preload="none").
 * Sem depoimentos cadastrados, mostra o aviso de [PREENCHER] (nunca inventar).
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            aria-hidden
            data-reveal
            style={{ "--i": i } as CSSProperties}
            className="hidden min-h-56 flex-col justify-between rounded-card border border-dashed border-line-strong p-7 md:flex"
          >
            <Quote className="size-9 text-sky-500/40" />
            <div className="space-y-2">
              <div className="h-2.5 w-4/5 rounded-full bg-sky-100" />
              <div className="h-2.5 w-3/5 rounded-full bg-sky-100" />
              <div className="mt-5 h-2.5 w-2/5 rounded-full bg-sky-100" />
            </div>
          </div>
        ))}
        <Pending className="md:col-span-3">
          Inclua depoimentos reais e autorizados em <code>src/config/content.ts</code> (texto e, se quiser, vídeo).
        </Pending>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((t, i) => (
        <li key={t.id} data-reveal style={{ "--i": i } as CSSProperties}>
          <figure className="card spotlight flex h-full flex-col overflow-hidden">
            {t.video && (
              <video
                src={t.video}
                poster={t.poster}
                controls
                preload="none"
                playsInline
                className="aspect-video w-full border-b border-line bg-navy-950 object-cover"
              />
            )}
            <div className="flex flex-1 flex-col p-7">
              <Quote className="size-9 text-sky-500" aria-hidden />
              <blockquote className="mt-4 flex-1 font-display text-[1.65rem] font-semibold leading-tight text-navy-900">
                “{t.text}”
              </blockquote>
              <figcaption className="mt-6 border-t border-line pt-4 text-ink-soft">
                <strong className="block font-semibold text-navy-900">{t.author}</strong>
                <span className="text-sm">{t.role}</span>
              </figcaption>
            </div>
          </figure>
        </li>
      ))}
    </ul>
  );
}
