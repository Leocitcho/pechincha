// Linkador automático de afiliados — MATERIALIZA no banco
// ---------------------------------------------------------------
// Quando o dono cadastra a tag de uma loja (painel → Afiliados),
// este script atualiza TODOS os produtos daquela rede que ainda não
// têm link manual, gravando o link montado (site da loja + tag).
//
// Uso: npx tsx scripts/linkar_afiliados.ts
// (roda de novo quando cadastrar uma tag nova — só mexe no que falta)
import { config as loadEnv } from "dotenv";
import * as path from "path";
import * as fs from "fs";

const root = path.resolve(__dirname, "..");
for (const file of [".env.local", ".env"]) {
  const p = path.join(root, file);
  if (fs.existsSync(p)) {
    loadEnv({ path: p });
    console.log(`📄 Lendo variáveis de: ${file}`);
    break;
  }
}

import { createClient } from "@supabase/supabase-js";
import { montarLinkAfiliado, type AffiliateConfig } from "../src/lib/affiliate";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("❌ Defina as chaves do Supabase no .env.local");
    process.exit(1);
  }
  const supabase = createClient(url, key);

  // 1) tags configuradas
  const { data: configsData, error: cfgErr } = await supabase
    .from("affiliate_configs")
    .select("*");
  if (cfgErr) {
    console.error("❌ Erro ao ler affiliate_configs:", cfgErr.message);
    process.exit(1);
  }
  const configs = (configsData ?? []) as unknown as AffiliateConfig[];
  const ativas = configs.filter(
    (c) =>
      c.ativo &&
      c.parametros &&
      typeof c.parametros === "object" &&
      Object.keys(c.parametros).length > 0,
  );
  console.log(`🔗 ${ativas.length} redes com tag configurada`);
  if (ativas.length === 0) {
    console.log("ℹ️ Nenhuma tag ainda. Cadastre no painel → Afiliados.");
    return;
  }
  const paramsByRede: Record<string, Record<string, string>> = {};
  for (const c of ativas) paramsByRede[c.rede] = c.parametros as Record<string, string>;

  // 2) produtos sem link manual, por rede
  let atualizados = 0;
  let semTag = 0;
  for (const rede of Object.keys(paramsByRede)) {
    const PAGE = 1000;
    let from = 0;
    for (;;) {
      const { data, error } = await supabase
        .from("products")
        .select("id, store, network, affiliate_url")
        .eq("network", rede)
        .is("affiliate_url", null)
        .range(from, from + PAGE - 1);
      if (error) {
        console.error(`❌ Erro rede ${rede}:`, error.message);
        break;
      }
      if (!data || data.length === 0) break;
      for (const p of data) {
        const link = montarLinkAfiliado({
          affiliateUrl: "",
          store: (p.store as string) ?? "Loja",
          network: rede,
          params: paramsByRede[rede],
        });
        if (!link || link === "#") continue;
        const { error: upErr } = await supabase
          .from("products")
          .update({ affiliate_url: link })
          .eq("id", p.id);
        if (!upErr) atualizados++;
      }
      if (data.length < PAGE) break;
      from += PAGE;
    }
  }

  // 3) produtos SEM rede (ou rede sem tag) → deixa o site da loja puro
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .is("affiliate_url", null);
  semTag = count ?? 0;

  console.log(`✅ ${atualizados} produtos linkados automaticamente!`);
  console.log(`   (${semTag} ainda sem link: redes sem tag cadastrada ou loja sem afiliado)`);
  console.log("   Dica: cadastre as tags no painel → Afiliados e rode de novo.");
}

main();
