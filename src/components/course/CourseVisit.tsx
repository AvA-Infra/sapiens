"use client";

import { useEffect } from "react";
import type { CourseId } from "@/config/courses";
import { chooseCourse } from "@/lib/school/choice";

/** Abrir a página de um curso também conta como escolha: o menu e o fundo passam a usar a cor dele. */
export function CourseVisit({ id }: { id: CourseId }) {
  useEffect(() => chooseCourse(id), [id]);
  return null;
}
