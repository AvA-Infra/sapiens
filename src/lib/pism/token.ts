import "server-only";
import { createHash, randomInt } from "node:crypto";

/**
 * Token de ativação: "PISM-XXXX-XXXX". Alfabeto sem caracteres parecidos (0/O, 1/I/L), para ditar
 * e digitar sem erro: 31 símbolos, 8 posições (~40 bits). Uso único, validade curta e limite de
 * tentativas por IP tornam a adivinhação inviável. No banco fica só o SHA-256.
 */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateToken() {
  const pick = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `PISM-${pick()}-${pick()}`;
}

/** Aceita minúsculas, espaços e sem hífens: "pism 7k3f9qxa" vira "PISM-7K3F-9QXA". */
export function normalizeToken(input: string) {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^PISM/, "");
  if (raw.length !== 8) return null;
  return `PISM-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

export const hashToken = (normalized: string) => createHash("sha256").update(normalized).digest("hex");
