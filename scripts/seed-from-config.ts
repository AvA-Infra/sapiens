/**
 * Gera o SQL de conteúdo da escola a partir de src/config/courses.ts (a única fonte dos cursos).
 *
 *   node --experimental-strip-types scripts/seed-from-config.ts > supabase/seed-escola.sql
 *
 * Os ids são determinísticos (md5 do id da configuração), então dá para rodar de novo depois de editar
 * a configuração: o que existe é atualizado, o que é novo é criado. Não apaga nada.
 * Não grava alunos, matrículas nem pagamentos: isso nasce do uso real do site.
 */
import { courses } from "../src/config/courses.ts";

const q = (s: string | null | undefined) => (s == null ? "null" : `'${s.replace(/'/g, "''")}'`);
const id = (key: string) => `md5('sapiens:${key}')::uuid`;
const arr = (items: string[]) => `array[${items.map(q).join(", ")}]::text[]`;

const out: string[] = [];
const emit = (s: string) => out.push(s);

emit("-- GERADO por scripts/seed-from-config.ts a partir de src/config/courses.ts. Não edite à mão.");
emit("-- Rode depois de supabase/migrations/0003_escola.sql. Preços, professores e depoimentos da configuração são EXEMPLOS.");
emit("begin;");

courses.forEach((c, ci) => {
  emit(`\n-- ${c.name}`);
  emit(
    `insert into public.courses (id, slug, title, description, tagline, color, position, published) values (${id(c.id)}, ${q(c.id)}, ${q(c.name)}, ${q(c.heroLead)}, ${q(c.promise)}, ${q(c.color)}, ${ci}, true)\n` +
      `  on conflict (slug) do update set title = excluded.title, description = excluded.description, tagline = excluded.tagline, color = excluded.color, position = excluded.position, published = true;`,
  );
  for (const p of c.plans) {
    emit(
      `insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended) values (${id(`${c.id}:${p.id}`)}, (select id from public.courses where slug = ${q(c.id)}), ${q(p.id)}, ${q(p.name)}, ${p.months}, ${p.monthlyCents}, ${arr(p.includes)}, ${p.recommended ? "true" : "false"})\n` +
        `  on conflict (course_id, code) do update set name = excluded.name, months = excluded.months, monthly_cents = excluded.monthly_cents, includes = excluded.includes, recommended = excluded.recommended;`,
    );
  }
  c.subjects.forEach((s, si) => {
    emit(
      `insert into public.subjects (id, course_id, title, position) values (${id(s.id)}, (select id from public.courses where slug = ${q(c.id)}), ${q(s.name)}, ${si})\n` +
        `  on conflict (id) do update set title = excluded.title, position = excluded.position;`,
    );
    s.modules.forEach((m, mi) => {
      emit(
        `insert into public.modules (id, course_id, subject_id, title, position) values (${id(m.id)}, (select id from public.courses where slug = ${q(c.id)}), ${id(s.id)}, ${q(m.title)}, ${si * 100 + mi})\n` +
          `  on conflict (id) do update set subject_id = excluded.subject_id, title = excluded.title, position = excluded.position;`,
      );
      m.exercises.forEach((e, ei) => {
        emit(
          `insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (${id(e.id)}, ${id(m.id)}, ${q(e.prompt)}, ${q(JSON.stringify(e.choices))}::jsonb, ${q(e.answer)}, ${q(e.explanation)}, ${ei})\n` +
            `  on conflict (id) do update set prompt = excluded.prompt, choices = excluded.choices, answer = excluded.answer, explanation = excluded.explanation, position = excluded.position;`,
        );
      });
      m.lessons.forEach((l, li) => {
        emit(
          `insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (${id(l.id)}, ${id(m.id)}, ${q(l.title)}, ${q(l.summary)}, ${li}, ${l.minutes * 60}, ${l.free ? "true" : "false"}, true)\n` +
            `  on conflict (id) do update set title = excluded.title, description = excluded.description, position = excluded.position, duration_seconds = excluded.duration_seconds, free = excluded.free;`,
        );
        (l.exercises ?? []).forEach((e, ei) => {
          emit(
            `insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (${id(e.id)}, ${id(l.id)}, ${q(e.prompt)}, ${q(JSON.stringify(e.choices))}::jsonb, ${q(e.answer)}, ${q(e.explanation)}, ${ei})\n` +
              `  on conflict (id) do update set prompt = excluded.prompt, choices = excluded.choices, answer = excluded.answer, explanation = excluded.explanation, position = excluded.position;`,
          );
        });
      });
    });
  });
});

emit("\ncommit;");
console.log(out.join("\n"));
