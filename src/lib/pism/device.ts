/** Nome legível do aparelho a partir do user agent: "Chrome no Android", "Safari no iPhone". */
export function deviceLabel(ua: string | null | undefined) {
  const s = ua ?? "";
  const os = /iPhone/.test(s)
    ? "iPhone"
    : /iPad/.test(s)
      ? "iPad"
      : /Android/.test(s)
        ? "Android"
        : /Windows/.test(s)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(s)
            ? "Mac"
            : /CrOS/.test(s)
              ? "Chromebook"
              : /Linux/.test(s)
                ? "Linux"
                : "aparelho desconhecido";
  const browser = /Edg\//.test(s)
    ? "Edge"
    : /OPR\/|Opera/.test(s)
      ? "Opera"
      : /SamsungBrowser/.test(s)
        ? "Samsung Internet"
        : /Firefox|FxiOS/.test(s)
          ? "Firefox"
          : /CriOS|Chrome\//.test(s)
            ? "Chrome"
            : /Safari\//.test(s)
              ? "Safari"
              : "Navegador";
  return `${browser} no ${os}`;
}

/** "há 2 h", "há 5 min", "agora há pouco". */
export function timeAgo(iso: string | null | undefined, now = Date.now()) {
  if (!iso) return "";
  const min = Math.round((now - new Date(iso).getTime()) / 60000);
  if (min < 2) return "agora há pouco";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return `há ${d} ${d === 1 ? "dia" : "dias"}`;
}

/** Cookie que identifica o navegador (aleatório, sem dado pessoal). Mesmo aparelho = sem pedir confirmação. */
export const DEVICE_COOKIE = "pism_dispositivo";
