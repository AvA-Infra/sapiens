"use client";

import { useSyncExternalStore } from "react";
import { isCourseId, type CourseId } from "@/config/courses";
import { COURSE_STORAGE_KEY } from "@/components/theme/theme";

/**
 * Curso escolhido na entrada animada (ou no seletor do menu). Fica no localStorage, para a pessoa
 * voltar ao site e encontrar o curso dela; também pinta a luz difusa do fundo (html[data-glow]).
 */

const EVENT = "sapiens:curso";

function read(): CourseId | null {
  try {
    const v = window.localStorage.getItem(COURSE_STORAGE_KEY);
    return isCourseId(v) ? v : null;
  } catch {
    return null;
  }
}

export function chooseCourse(id: CourseId) {
  try {
    window.localStorage.setItem(COURSE_STORAGE_KEY, id);
  } catch {
    /* sem localStorage: vale só nesta visita */
  }
  document.documentElement.setAttribute("data-glow", id);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Curso escolhido; null no servidor e quando a pessoa ainda não escolheu. */
export function useChosenCourse(): CourseId | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Curso da página atual (/biomedicas...), se houver. */
export function courseFromPath(pathname: string | null): CourseId | null {
  const first = pathname?.split("/")[1] ?? "";
  return isCourseId(first) ? first : null;
}
