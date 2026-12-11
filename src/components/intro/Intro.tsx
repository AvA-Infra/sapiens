"use client";

import { useEffect, useRef, useState } from "react";
import { openCurtain } from "@/components/intro/RouteCurtain";
import { pismModules } from "@/config/content";

/** Os três núcleos da abertura: os módulos do PISM, cada um na sua cor. */
const courses = pismModules;

/**
 * ENTRADA ANIMADA (design original da home), só na home e uma vez por visita.
 *
 *   0,0s  partículas soltas convergem e formam a palavra PISM (com ligações de molécula) + barra de progresso
 *   1,1s  a palavra se recolhe numa célula luminosa, que pulsa
 *   1,7s  mitose: a célula se divide em um núcleo por módulo (I, II e III), cada um ganha a sua cor e o seu peso
 *   2,6s  pronto: os núcleos flutuam e reagem ao cursor; clicar num deles abre a página daquele módulo (cortina)
 *
 * - Canvas 2D (leve, sem biblioteca). No celular, menos partículas e resolução limitada.
 * - "Pular" sempre visível (e Esc). Com "reduzir movimento", mostra os núcleos parados, sem a animação.
 * - Os núcleos são botões de verdade (teclado e leitor de tela), posicionados sobre o desenho.
 * - O que estiver por baixo (a home) continua no HTML: sem JavaScript, a entrada nem aparece.
 */

export const INTRO_SESSION_KEY = "sapiens-intro";

type P = { x: number; y: number; sx: number; sy: number; tx: number; ty: number; k: number; a: number; r: number; s: number; atom: boolean };

const T_FORM = 850; // partículas chegam na palavra
const T_TEXT = 1250; // a palavra fica legível por um instante e começa a se recolher
const T_CELL = 1750;
const T_SPLIT = 2600;

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeIO = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const BASE: [number, number, number] = [226, 234, 250];

/** Onde fica cada núcleo: em linha no desktop, em coluna no celular. */
function layout(w: number, h: number, n: number) {
  const portrait = w < 720 || h > w * 1.15;
  const r = portrait ? Math.min(w * 0.2, h * 0.1, 90) : Math.min(w * 0.095, h * 0.17, 150);
  return Array.from({ length: n }, (_, i) =>
    portrait
      ? { x: w / 2, y: h * (0.3 + (i * 0.52) / Math.max(1, n - 1)), r }
      : { x: w * (0.5 + (i - (n - 1) / 2) * 0.27), y: h * 0.52, r },
  );
}

export function Intro({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const chosen = useRef(false);

  // Esc = pular
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      /* sem sessionStorage */
    }
  }

  function skip() {
    if (chosen.current) return;
    finish();
    setLeaving(true);
    window.setTimeout(onDone, 450);
  }

  function pick(i: number) {
    if (chosen.current) return;
    chosen.current = true;
    const c = courses[i];
    const box = nodeRefs.current[i]?.getBoundingClientRect();
    finish();
    // Como no design original: o núcleo escolhido cresce como uma cortina na cor do módulo e abre a página dele.
    openCurtain({
      x: box ? box.left + box.width / 2 : window.innerWidth / 2,
      y: box ? box.top + box.height / 2 : window.innerHeight / 2,
      r: box ? box.width / 2 : 80,
      color: c.color,
      href: `/modulo/${c.n}`,
    });
    window.setTimeout(onDone, 700);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 720;
    const lite = document.documentElement.classList.contains("lite");
    const dpr = Math.min(window.devicePixelRatio || 1, small || lite ? 1.5 : 2);
    const N = courses.length;
    // Sobre o fundo azul-marinho, as cores dos cursos entram clareadas para os pontos aparecerem.
    const colors = courses.map((c) => hexToRgb(c.color).map((v) => Math.round(v + (255 - v) * 0.45)) as [number, number, number]);
    let w = 0;
    let h = 0;
    let nodes = layout(1, 1, N);
    let parts: P[] = [];
    const pointer = { x: -9999, y: -9999 };
    let hovered = -1;
    const grow = Array.from({ length: N }, () => 1); // aumento suave do núcleo sob o cursor

    const count = lite ? 420 : small ? 700 : 1700;
    const fontFace = getComputedStyle(document.documentElement).getPropertyValue("--font-display-face").trim() || "sans-serif";

    /** Pontos da palavra PISM, lidos de um canvas fora da tela. */
    function textPoints(): [number, number][] {
      const off = document.createElement("canvas");
      const fs = Math.min(w * (small ? 0.17 : 0.13), 190);
      if (wordRef.current) {
        wordRef.current.style.fontSize = `${fs}px`;
        wordRef.current.style.top = `${h / 2 - h * 0.04}px`;
      }
      off.width = Math.ceil(w);
      off.height = Math.ceil(fs * 1.4);
      const o = off.getContext("2d")!;
      o.fillStyle = "#fff";
      o.font = `700 ${fs}px ${fontFace}`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillText("PISM", off.width / 2, off.height / 2);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const pts: [number, number][] = [];
      const step = Math.max(2, Math.round(fs / (small ? 30 : 46)));
      for (let y = 0; y < off.height; y += step)
        for (let x = 0; x < off.width; x += step) if (data[(y * off.width + x) * 4 + 3] > 128) pts.push([x, y + h / 2 - off.height / 2 - h * 0.04]);
      return pts.length ? pts : [[w / 2, h / 2]];
    }

    function build() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = layout(w, h, N);
      const pts = textPoints();
      // Embaralha os pontos da palavra para cada partícula pegar um lugar diferente (cobre a palavra toda).
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      parts = Array.from({ length: count }, (_, i) => {
        const [tx, ty] = pts[i % pts.length];
        // Começa como poeira espalhada pela tela inteira (algo visível desde o primeiro quadro).
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        return {
          x: sx,
          y: sy,
          sx,
          sy,
          tx: tx + (Math.random() - 0.5) * 0.8,
          ty: ty + (Math.random() - 0.5) * 0.8,
          k: i % N,
          a: Math.random() * Math.PI * 2,
          r: 0.35 + Math.random() * 0.65,
          s: Math.random(),
          atom: i % 23 === 0,
        };
      });
      placeButtons(0);
    }

    function placeButtons(t: number) {
      nodes.forEach((n, i) => {
        const el = nodeRefs.current[i];
        if (!el) return;
        const fx = Math.sin(t / 1400 + i * 2.1) * 6;
        const fy = Math.cos(t / 1700 + i * 1.3) * 6;
        el.style.width = el.style.height = `${n.r * 2}px`;
        el.style.transform = `translate(${n.x - n.r + fx}px, ${n.y - n.r + fy}px)`;
      });
    }

    build();
    let raf = 0;
    const t0 = performance.now();
    let shown = false;

    function frame(now: number) {
      const t = reduce ? T_SPLIT + 400 : now - t0;
      ctx!.clearRect(0, 0, w, h);
      ctx!.globalCompositeOperation = "lighter";

      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, t / T_TEXT)})`;
      // A palavra nítida aparece por cima das partículas quando elas chegam, e some quando viram célula.
      if (wordRef.current) {
        const inW = ease((t - T_FORM + 250) / 350);
        const outW = 1 - ease((t - T_TEXT) / 260);
        wordRef.current.style.opacity = String(Math.max(0, Math.min(inW, outW)));
        wordRef.current.style.transform = `translateY(-50%) scale(${1 - 0.06 * (1 - outW)})`;
      }

      // Centro da célula e posição de cada núcleo (com flutuação e atração do cursor)
      const cx = w / 2;
      const cy = h / 2 - h * 0.02;
      const cellR = Math.min(w, h) * (small ? 0.2 : 0.16);
      const pulse = 1 + 0.06 * Math.sin(Math.max(0, t - T_TEXT) / 140) * (t < T_SPLIT ? 1 : 0);
      const split = easeIO((t - T_CELL) / (T_SPLIT - T_CELL));
      const centers = nodes.map((n, i) => {
        let x = n.x + Math.sin(t / 1400 + i * 2.1) * 6;
        let y = n.y + Math.cos(t / 1700 + i * 1.3) * 6;
        const dx = pointer.x - x;
        const dy = pointer.y - y;
        const d = Math.hypot(dx, dy);
        if (d < n.r * 2.4 && t > T_SPLIT) {
          const f = (1 - d / (n.r * 2.4)) * 0.12;
          x += dx * f;
          y += dy * f;
        }
        grow[i] += ((hovered === i && t > T_SPLIT ? 1.12 : 1) - grow[i]) * 0.12;
        return { x: cx + (x - cx) * split, y: cy + (y - cy) * split, r: (cellR + (n.r - cellR) * split) * grow[i] };
      });

      // Halo de cada núcleo (aparece na divisão)
      if (t > T_TEXT) {
        const glow = t < T_CELL ? ease((t - T_TEXT) / 400) : 1;
        if (split < 0.05) {
          const g = ctx!.createRadialGradient(cx, cy, 0, cx, cy, cellR * 1.6 * pulse);
          g.addColorStop(0, `rgba(${BASE.join(",")},${0.22 * glow})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx!.fillStyle = g;
          ctx!.fillRect(0, 0, w, h);
        } else {
          centers.forEach((c, i) => {
            const col = colors[i];
            const boost = 1 + (grow[i] - 1) * 6;
            const g = ctx!.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 1.7);
            g.addColorStop(0, `rgba(${col.join(",")},${0.26 * split * boost})`);
            g.addColorStop(0.6, `rgba(${col.join(",")},${0.07 * split * boost})`);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx!.fillStyle = g;
            ctx!.fillRect(c.x - c.r * 2, c.y - c.r * 2, c.r * 4, c.r * 4);
          });
        }
      }

      // Partículas
      const atoms: [number, number][] = [];
      for (const p of parts) {
        let x: number;
        let y: number;
        if (t < T_TEXT) {
          const e = ease((t - p.s * 200) / (T_FORM - 200));
          x = p.sx + (p.tx - p.sx) * e;
          y = p.sy + (p.ty - p.sy) * e;
        } else {
          // posição na membrana / dentro do núcleo do curso desta partícula
          const c = centers[p.k];
          const spin = t / (2600 + p.s * 2200) + p.a;
          const inner = p.atom ? 0.35 + p.s * 0.4 : 0.82 + p.r * 0.22;
          const rr = c.r * inner * (split < 0.05 ? pulse : 1);
          const mx = c.x + Math.cos(spin) * rr;
          const my = c.y + Math.sin(spin) * rr * (split > 0 && split < 1 ? 1 - 0.25 * Math.sin(split * Math.PI) : 1);
          const e = easeIO((t - T_TEXT) / 520);
          x = p.tx + (mx - p.tx) * e;
          y = p.ty + (my - p.ty) * e;
        }
        p.x = x;
        p.y = y;
        const col = t > T_CELL ? colors[p.k].map((v, j) => Math.round(BASE[j] + (v - BASE[j]) * split)) : BASE;
        const alpha = t < T_TEXT ? 0.3 + 0.6 * ease(t / T_FORM) : 0.85;
        ctx!.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha * (0.55 + p.r * 0.45)})`;
        const size = p.atom ? 2.6 : 1.2 + p.r * 1.1;
        ctx!.fillRect(x - size / 2, y - size / 2, size, size);
        if (p.atom) atoms.push([x, y]);
      }

      // Ligações de molécula entre os "átomos" maiores (poucos: leve)
      if (t < T_CELL) {
        ctx!.strokeStyle = `rgba(${BASE.join(",")},${0.16 * (1 - ease((t - T_TEXT) / 500))})`;
        ctx!.lineWidth = 0.7;
        ctx!.beginPath();
        for (let i = 0; i < atoms.length; i++)
          for (let j = i + 1; j < atoms.length; j++) {
            const dx = atoms[i][0] - atoms[j][0];
            const dy = atoms[i][1] - atoms[j][1];
            if (dx * dx + dy * dy < 120 * 120) {
              ctx!.moveTo(atoms[i][0], atoms[i][1]);
              ctx!.lineTo(atoms[j][0], atoms[j][1]);
            }
          }
        ctx!.stroke();
      }

      ctx!.globalCompositeOperation = "source-over";
      placeButtons(t);
      if (!shown && t > T_SPLIT - 250) {
        shown = true;
        setReady(true);
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      hovered = nodes.findIndex((n) => Math.hypot(e.clientX - n.x, e.clientY - n.y) < n.r);
      if (reduce) frame(performance.now());
    };
    const onResize = () => {
      build();
      if (reduce) frame(performance.now());
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // O foco vai para a própria entrada (não para um núcleo, para não parecer que um curso já foi escolhido).
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Aprovação PISM: escolha o seu módulo"
      ref={rootRef}
      tabIndex={-1}
      className="intro-root outline-none fixed inset-0 z-[90] overflow-hidden bg-[#061528] transition-opacity duration-500"
      style={{ opacity: leaving ? 0 : 1 }}
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0" />
      <p
        ref={wordRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 text-center font-display font-bold leading-none tracking-[-0.01em] text-white opacity-0"
       
      >
        PISM
      </p>

      {/* Barra de progresso fina */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-white/5">
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-[#7ea6ff]" />
      </div>

      <p
        className="pointer-events-none absolute inset-x-0 top-[9vh] px-6 text-center font-display text-[clamp(1.5rem,3.2vw,2.5rem)] font-bold text-white transition-[opacity,transform] duration-700"
        style={{ opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(12px)" }}
      >
        Em que módulo você está?
      </p>

      {courses.map((c, i) => (
        <button
          key={c.n}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          type="button"
          onClick={() => pick(i)}
          tabIndex={ready ? 0 : -1}
          aria-label={`${c.name}, ${c.year}, peso ${c.weight}`}
          className="group absolute left-0 top-0 rounded-full outline-offset-8 transition-[opacity] duration-500 focus-visible:outline-2 focus-visible:outline-white"
          style={{ opacity: ready ? 1 : 0, pointerEvents: ready ? "auto" : "none" }}
        >
          <span
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[clamp(1.4rem,2.6vw,2.4rem)] font-bold text-white transition-transform duration-300 group-hover:scale-105"
          >
            <span className="mb-1 block text-center font-sans text-xs font-bold tracking-[0.04em] text-white/70">PISM</span>
            {c.name}
            <span className="mt-1 block text-center font-sans text-xs font-semibold text-white/60">peso {c.weight}</span>
          </span>
          <span
            className="absolute left-1/2 top-[calc(100%+0.75rem)] w-[min(16rem,80vw)] -translate-x-1/2 text-center text-sm leading-snug text-white/70 max-[719px]:hidden"
          >
            {c.year}
          </span>
        </button>
      ))}

      <button
        type="button"
        onClick={skip}
        className="btn glass absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-4 h-12 rounded-[14px] !bg-white/10 px-6 text-[0.95rem] font-semibold text-white/85 hover:border-white/60 hover:text-white sm:right-8"
      >
        Pular
      </button>
    </div>
  );
}
