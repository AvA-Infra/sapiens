import "server-only";
import { createHmac } from "node:crypto";

/**
 * Zoom Meeting SDK (Component View): só liga quando ZOOM_SDK_KEY e ZOOM_SDK_SECRET estão configurados
 * (app "Meeting SDK" no Zoom Marketplace). Sem eles, a sala abre o link da reunião no app do Zoom.
 */
export const zoomEnabled = () => Boolean(process.env.ZOOM_SDK_KEY && process.env.ZOOM_SDK_SECRET);
export const ZOOM_SDK_VERSION = process.env.ZOOM_SDK_VERSION ?? "3.13.2";

const b64url = (v: string | Buffer) => Buffer.from(v).toString("base64url");

/** Assinatura (JWT HS256) que autoriza entrar na reunião como participante (role 0), válida por 2 h. */
export function zoomSignature(meetingNumber: string, role: 0 | 1 = 0) {
  const key = process.env.ZOOM_SDK_KEY!;
  const secret = process.env.ZOOM_SDK_SECRET!;
  const iat = Math.floor(Date.now() / 1000) - 30;
  const exp = iat + 2 * 60 * 60;
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ appKey: key, sdkKey: key, mn: meetingNumber, role, iat, exp, tokenExp: exp }));
  const sig = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return { signature: `${header}.${payload}.${sig}`, sdkKey: key };
}
