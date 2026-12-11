import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

/** Configuração da plataforma (tabela pism_config, editada pelo admin em /painel/configuracoes). */
export type PismConfig = {
  provaData: string | null;
  provaRotulo: string;
  calcMax: { 1: number; 2: number; 3: number };
  limiteTrocasSemana: number;
  tokenValidadeDias: number;
};

export const CONFIG_TAG = "pism-config";

const defaults: PismConfig = {
  provaData: null,
  provaRotulo: "PISM",
  calcMax: { 1: 100, 2: 100, 3: 100 },
  limiteTrocasSemana: 3,
  tokenValidadeDias: 7,
};

/**
 * Lida com cache (as páginas públicas continuam estáticas); o painel chama updateTag(CONFIG_TAG) ao salvar.
 * Usa a chave pública: a tabela é de leitura livre (policy "config: todos leem").
 */
export async function getPismConfig(): Promise<PismConfig> {
  "use cache";
  cacheTag(CONFIG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured) return defaults;
  try {
    const sb = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
    const { data } = await sb.from("pism_config").select("*").eq("id", 1).maybeSingle();
    if (!data) return defaults;
    const max = (data.calc_max ?? {}) as Record<string, number>;
    return {
      provaData: data.prova_data,
      provaRotulo: data.prova_rotulo ?? "PISM",
      calcMax: { 1: Number(max["1"] ?? 100), 2: Number(max["2"] ?? 100), 3: Number(max["3"] ?? 100) },
      limiteTrocasSemana: data.limite_trocas_semana ?? 3,
      tokenValidadeDias: data.token_validade_dias ?? 7,
    };
  } catch {
    return defaults;
  }
}
