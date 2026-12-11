import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

/**
 * O símbolo da marca em PNG (ícone do app, apple-touch-icon). `maskable`: com respiro para o Android
 * recortar em círculo sem cortar as barras.
 */
export function brandIcon(size: number, maskable = false) {
  const pad = maskable ? size * 0.2 : 0;
  const inner = size - pad * 2;
  const u = inner / 48;
  const bar = (x: number, y: number, h: number, color: string, opacity = 1) => (
    <div
      style={{
        position: "absolute",
        left: pad + x * u,
        top: pad + y * u,
        width: 7 * u,
        height: h * u,
        borderRadius: 2 * u,
        background: color,
        opacity,
      }}
    />
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: size,
          height: size,
          position: "relative",
          display: "flex",
          background: brand.colors.primary,
          borderRadius: maskable ? 0 : 12 * u,
        }}
      >
        {bar(10, 28.4, 9.6, "#fff", 0.72)}
        {bar(20.5, 23.6, 14.4, "#fff", 0.86)}
        {bar(31, 14, 24, "#bfddf5")}
      </div>
    ),
    { width: size, height: size },
  );
}
