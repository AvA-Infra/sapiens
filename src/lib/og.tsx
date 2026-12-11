import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
import { pismModules } from "@/config/content";

/** Tamanho padrão da prévia de compartilhamento (WhatsApp, Instagram, LinkedIn, X). */
export const ogSize = { width: 1200, height: 630 };

/**
 * Fontes lidas do disco uma vez e guardadas em cache ("use cache"): assim a imagem é gerada no build
 * (estática) mesmo com Cache Components. Caminhos literais para o bundler incluir só estes arquivos.
 */
async function loadAssets() {
  "use cache";
  const [extraBold, medium] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/og/SchibstedGrotesk-ExtraBold.woff")),
    readFile(join(process.cwd(), "src/assets/og/HankenGrotesk-Medium.woff")),
  ]);
  return {
    extraBold: extraBold.toString("base64"),
    medium: medium.toString("base64"),
  };
}

/**
 * Prévia de compartilhamento gerada no build (next/og), no visual do site:
 * azul-marinho com grid, o símbolo da marca, o título em Schibsted Grotesk e os pesos do PISM.
 */
export async function renderOg({ eyebrow, title }: { eyebrow: string; title: string }) {
  const assets = await loadAssets();
  const extraBold = Buffer.from(assets.extraBold, "base64");
  const medium = Buffer.from(assets.medium, "base64");
  const stats = pismModules.map((m) => [`× ${m.weight}`, m.name] as const);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0b2545",
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "56px 56px, 56px 56px",
          color: "#ffffff",
          fontFamily: "Schibsted Grotesk",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#1f4fbf", display: "flex", alignItems: "flex-end", gap: 6, padding: "0 13px 13px" }}>
            <div style={{ width: 9, height: 13, borderRadius: 3, background: "rgba(255,255,255,0.72)" }} />
            <div style={{ width: 9, height: 19, borderRadius: 3, background: "rgba(255,255,255,0.86)" }} />
            <div style={{ width: 9, height: 32, borderRadius: 3, background: "#bfddf5" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: 1, lineHeight: 1 }}>{brand.logo.main}</span>
            <span style={{ fontSize: 16, fontWeight: 500, letterSpacing: 4, color: "#8db2f5", marginTop: 6, fontFamily: "Hanken Grotesk" }}>
              {brand.logo.top.toUpperCase()}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 22, fontWeight: 500, letterSpacing: 3, color: "#8db2f5", textTransform: "uppercase", fontFamily: "Hanken Grotesk" }}>
            {eyebrow}
          </span>
          <span style={{ fontSize: title.length > 48 ? 60 : 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2, marginTop: 14, maxWidth: 1000 }}>
            {title}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 48 }}>
            {stats.map(([n, label]) => (
              <div key={label} style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 56, fontWeight: 800, lineHeight: 1, letterSpacing: -1.5 }}>{n}</span>
                <span style={{ fontSize: 20, fontWeight: 500, color: "#a9b8cc", fontFamily: "Hanken Grotesk" }}>{label}</span>
              </div>
            ))}
          </div>
          <span style={{ fontSize: 20, fontWeight: 500, color: "#a9b8cc", fontFamily: "Hanken Grotesk" }}>
            {brand.logo.tagline}
          </span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Schibsted Grotesk", data: extraBold, weight: 800, style: "normal" },
        { name: "Hanken Grotesk", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
