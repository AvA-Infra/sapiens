import Image from "next/image";
import type { CSSProperties } from "react";
import { ImageIcon } from "lucide-react";
import { Pending, showPending } from "@/components/ui/Section";
import type { Photo } from "@/config/content";
import { cn } from "@/lib/cn";

// Desfoque padrão enquanto a foto carrega (azul neutro da marca, 8x6 px em SVG).
const fallbackBlur =
  "data:image/svg+xml;base64," +
  "PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCA4IDYnPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0nZycgeDE9JzAnIHkxPScwJyB4Mj0nMScgeTI9JzEnPjxzdG9wIHN0b3AtY29sb3I9JyNlN2VlZmYnLz48c3RvcCBvZmZzZXQ9JzEnIHN0b3AtY29sb3I9JyNjM2NlZTAnLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0nOCcgaGVpZ2h0PSc2JyBmaWxsPSd1cmwoI2cpJy8+PC9zdmc+";

// Mosaico: a primeira foto ocupa 2x2 no desktop.
const spans = ["lg:col-span-2 lg:row-span-2", "", "", "", ""];

/**
 * Galeria do espaço. Com fotos: mosaico com next/image e desfoque enquanto carrega.
 * Sem fotos: nada para o público; com NEXT_PUBLIC_MOSTRAR_PENDENCIAS=1, as molduras vazias e o aviso [PREENCHER].
 */
export function SpaceGallery({ photos, limit }: { photos: Photo[]; limit?: number }) {
  const list = limit ? photos.slice(0, limit) : photos;

  if (list.length === 0) {
    if (!showPending) return null;
    return (
      <div>
        <ul aria-hidden className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] lg:grid-cols-4">
          {spans.map((s, i) => (
            <li
              key={i}
              data-reveal
              style={{ "--i": i } as CSSProperties}
              className={cn(
                "relative grid place-items-center overflow-hidden rounded-card border border-dashed border-line-strong bg-surface",
                s,
                i === 0 && "col-span-2",
              )}
            >
              <div className="bg-grid absolute inset-0 [mask-image:none]" />
              <span className="relative flex flex-col items-center gap-2 text-ink-soft">
                <ImageIcon className="size-6 text-highlight/60" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em]">Foto do espaço</span>
              </span>
            </li>
          ))}
        </ul>
        <Pending className="mt-4">
          Adicione fotos das salas e do ambiente em <code>public/estrutura</code> e liste em <code>spacePhotos</code>{" "}
          (src/config/content.ts).
        </Pending>
      </div>
    );
  }

  return (
    <ul className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] lg:grid-cols-4">
      {list.map((p, i) => (
        <li
          key={p.src}
          data-reveal
          style={{ "--i": i } as CSSProperties}
          className={cn("group relative overflow-hidden rounded-card border border-line bg-soft", spans[i % spans.length], i === 0 && "col-span-2")}
        >
          <Image
            src={p.src}
            alt={p.alt}
            fill
            placeholder="blur"
            blurDataURL={p.blurDataURL ?? fallbackBlur}
            sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        </li>
      ))}
    </ul>
  );
}
