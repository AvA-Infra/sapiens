import Image from "next/image";
import type { CSSProperties } from "react";
import type { Teacher } from "@/config/content";
import { isPlaceholder } from "@/config/content";

function initials(name: string) {
  if (isPlaceholder(name)) return "?";
  return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

/** Cartão de professor: foto (ou iniciais sobre o grid da marca), nome, matéria e mini bio. */
export function TeacherCard({ teacher, index = 0 }: { teacher: Teacher; index?: number }) {
  return (
    <article className="card spotlight lift group overflow-hidden" data-reveal style={{ "--i": index } as CSSProperties}>
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-sky-50">
        {teacher.photo ? (
          <Image
            src={teacher.photo}
            alt={`Foto de ${teacher.name}`}
            fill
            sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <>
            <div aria-hidden className="bg-grid absolute inset-0 [mask-image:none]" />
            <span
              aria-hidden
              className="absolute inset-0 grid place-items-center font-display text-7xl font-extrabold text-sky-500/40 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
            >
              {initials(teacher.name)}
            </span>
          </>
        )}
        <span className="absolute bottom-3 left-3 rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-semibold text-sky-600 backdrop-blur">
          {teacher.subject}
        </span>
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-bold text-navy-900">{teacher.name}</h3>
        <p className="mt-2 text-ink-soft">{teacher.bio}</p>
      </div>
    </article>
  );
}
