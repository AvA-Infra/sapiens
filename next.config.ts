import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Host do Supabase (HTTP e WebSocket) para connect-src.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).host : "";

/**
 * Content-Security-Policy estática (sem nonce), para manter as páginas públicas pré-renderizadas.
 * Limitação conhecida: 'unsafe-inline' em script-src (o Next injeta scripts inline de hidratação).
 * Em troca, tudo o mais é restrito: origens de frame, imagem e conexão são listadas uma a uma,
 * sem 'unsafe-eval' em produção, sem plugins, sem <base> externo e sem ser embutido em outros sites.
 * `live`: a sala da aula ao vivo, onde o Zoom Meeting SDK carrega scripts e WebAssembly do CDN da Zoom.
 */
function buildCsp(live = false) {
  const zoomScript = live ? " https://source.zoom.us 'wasm-unsafe-eval'" : "";
  const zoomConnect = live ? " https://*.zoom.us wss://*.zoom.us https://source.zoom.us" : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${zoomScript}${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline'${live ? " https://source.zoom.us" : ""}`,
    `img-src 'self' data: blob: https://i.ytimg.com${supabaseHost ? ` https://${supabaseHost}` : ""}${live ? " https://*.zoom.us" : ""}`,
    `font-src 'self' data:${live ? " https://source.zoom.us" : ""}`,
    `connect-src 'self' https://challenges.cloudflare.com${supabaseHost ? ` https://${supabaseHost} wss://${supabaseHost}` : ""}${zoomConnect}${isDev ? " ws://localhost:* http://localhost:*" : ""}`,
    // Quem pode ser embutido: vídeo (YouTube não listado, Bunny, Panda), Instagram, Google Maps, Turnstile e Zoom.
    "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://iframe.mediadelivery.net https://*.pandavideo.com.br https://www.instagram.com https://www.google.com https://maps.google.com https://challenges.cloudflare.com https://*.zoom.us",
    "media-src 'self' blob: https:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

const baseHeaders = [
  // Só vale em HTTPS (Vercel). preload: só envie o domínio à lista depois de testar.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const securityHeaders = [
  { key: "Content-Security-Policy", value: buildCsp() },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()" },
  ...baseHeaders,
];

// Sala da aula ao vivo: o Zoom precisa de câmera e microfone (o aluno fala quando o professor libera).
const liveHeaders = [
  { key: "Content-Security-Policy", value: buildCsp(true) },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=()" },
  ...baseHeaders,
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/aprovados", destination: "/quem-cursa-aprova", permanent: true },
      { source: "/calculadora", destination: "/calculadora-pism", permanent: true },
      // Site antigo (cursos, planos, checkout): tudo virou o preparatório PISM.
      { source: "/cursos/:path*", destination: "/#turmas", permanent: false },
      { source: "/planos", destination: "/#turmas", permanent: false },
      { source: "/matricula", destination: "/#turmas", permanent: false },
      { source: "/checkout/:path*", destination: "/#turmas", permanent: false },
      { source: "/cadastrar", destination: "/ativar", permanent: false },
      { source: "/biomedicas", destination: "/", permanent: false },
      { source: "/exatas", destination: "/", permanent: false },
      { source: "/humanas", destination: "/", permanent: false },
      { source: "/demo/:path*", destination: "/", permanent: false },
      { source: "/admin", destination: "/painel", permanent: false },
      { source: "/admin/:path*", destination: "/painel", permanent: false },
      { source: "/professor", destination: "/painel", permanent: false },
      { source: "/professor/:path*", destination: "/painel", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/((?!aluno/ao-vivo/).*)", headers: securityHeaders },
      { source: "/aluno/ao-vivo/:path*", headers: liveHeaders },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
