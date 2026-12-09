import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { totals } from "@/lib/approved-stats";
import { site } from "@/config/site";

/** Tamanho padrão da prévia de compartilhamento (WhatsApp, Instagram, LinkedIn, X). */
export const ogSize = { width: 1200, height: 630 };

/**
 * Fontes e logo lidas do disco uma vez e guardadas em cache ("use cache"): assim a imagem é gerada no build
 * (estática) mesmo com Cache Components. Caminhos literais para o bundler incluir só estes arquivos.
 */
async function loadAssets() {
  "use cache";
  const [extraBold, medium, brain] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/og/BarlowCondensed-ExtraBold.ttf")),
    readFile(join(process.cwd(), "src/assets/og/BarlowCondensed-Medium.ttf")),
    readFile(join(process.cwd(), "public/marca/cerebro-2x.png")),
  ]);
  return {
    extraBold: extraBold.toString("base64"),
    medium: medium.toString("base64"),
    logo: `data:image/png;base64,${brain.toString("base64")}`,
  };
}

/**
 * Prévia de compartilhamento gerada no build (next/og), no visual do site:
 * azul-marinho com grid, cérebro da logo, título em Barlow Condensed e os números reais.
 */
export async function renderOg({ eyebrow, title }: { eyebrow: string; title: string }) {
  const assets = await loadAssets();
  const extraBold = Buffer.from(assets.extraBold, "base64");
  const medium = Buffer.from(assets.medium, "base64");
  const logo = assets.logo;
  const stats = [
    [totals.approvals, "aprovações"],
    [totals.medicine, "em Medicina"],
    [totals.institutions, "instituições"],
  ] as const;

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
          backgroundColor: "#0a1a3f",
          backgroundImage:
            "radial-gradient(ellipse 60% 80% at 90% 0%, rgba(47,123,255,0.45), transparent 70%), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 56px 56px, 56px 56px",
          color: "#ffffff",
          fontFamily: "Barlow Condensed",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse só aceita <img> */}
          <img src={logo} width={58} height={73} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: 2, lineHeight: 1 }}>SAPIENS</span>
            <span style={{ fontSize: 18, fontWeight: 500, letterSpacing: 5, color: "#8cc0ff", marginTop: 4 }}>
              CURSO DE BIOMÉDICAS
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 26, fontWeight: 500, letterSpacing: 4, color: "#8cc0ff", textTransform: "uppercase" }}>
            {eyebrow}
          </span>
          <span style={{ fontSize: title.length > 48 ? 76 : 96, fontWeight: 800, lineHeight: 0.95, marginTop: 14, maxWidth: 1000 }}>
            {title}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 48 }}>
            {stats.map(([n, label]) => (
              <div key={label} style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 64, fontWeight: 800, lineHeight: 1 }}>{n}</span>
                <span style={{ fontSize: 22, fontWeight: 500, color: "#aebfdf" }}>{label}</span>
              </div>
            ))}
          </div>
          <span style={{ fontSize: 22, fontWeight: 500, color: "#aebfdf" }}>
            {site.address.reference} · Campos dos Goytacazes
          </span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Barlow Condensed", data: extraBold, weight: 800, style: "normal" },
        { name: "Barlow Condensed", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
