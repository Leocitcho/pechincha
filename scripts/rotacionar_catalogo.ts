// ROTAÇÃO DIÁRIA DO CATÁLOGO — mantém ~20 mil ofertas ativas "frescas"
// ---------------------------------------------------------------------
// Toda vez que roda (todo dia de manhã, via GitHub Actions ou manual):
//  1) Marca como "esgotado" os produtos ativos mais antigos (~15%)
//  2) Reativa produtos esgotados com PREÇOS NOVOS (variação da semente
//     do dia) — assim a vitrine nunca fica parada
//  3) Garante que fique em torno de 20 mil ativos
//
// Uso: npx tsx scripts/rotacionar_catalogo.ts
import { config as loadEnv } from "dotenv";
import * as path from "path";
import * as fs from "fs";

const root = path.resolve(__dirname, "..");
for (const file of [".env.local", ".env"]) {
  const p = path.join(root, file);
  if (fs.existsSync(p)) {
    loadEnv({ path: p });
    break;
  }
}

import { createClient } from "@supabase/supabase-js";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("❌ Defina as chaves do Supabase no .env.local");
    process.exit(1);
  }
  const supabase = createClient(url, key);

  const HOJE = new Date().toISOString().slice(0, 10);
  const seed = parseInt(HOJE.replace(/-/g, ""), 10);
  const rnd = mulberry32(seed);
  const DRY_RUN = process.argv.includes("--dry-run");
  console.log(`📅 Rotação do dia ${HOJE}${DRY_RUN ? " (MODO TESTE — nada será alterado)" : ""}`);

  // 1) contagem atual de ativos
  const { count: ativos } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("status", "ativo");
  console.log(`   Ativos agora: ${ativos}`);

  // 2) marca como esgotado ~3 mil ativos mais antigos (rotação diária)
  const antigosIds: number[] = [];
  for (let from = 0; from < 3000; from += 1000) {
    const { data } = await supabase
      .from("products")
      .select("id")
      .eq("status", "ativo")
      .order("created_at", { ascending: true })
      .range(from, from + 999);
    if (!data || data.length === 0) break;
    antigosIds.push(...data.map((p) => p.id));
    if (data.length < 1000) break;
  }
  if (antigosIds.length > 0) {
    if (!DRY_RUN) {
      for (let i = 0; i < antigosIds.length; i += 500) {
        await supabase
          .from("products")
          .update({ status: "esgotado", updated_at: new Date().toISOString() })
          .in("id", antigosIds.slice(i, i + 500));
      }
    }
    console.log(`   ${DRY_RUN ? "🔍 (teste) iria marcar" : "✅"} ${antigosIds.length} ofertas antigas como esgotadas`);
  }

  // 3) reativa produtos esgotados com preços novos (mesma quantidade)
  const esgotadosRaw: { id: number; original_price: number; price: number }[] = [];
  for (let from = 0; from < 3000; from += 1000) {
    const { data } = await supabase
      .from("products")
      .select("id, original_price, price")
      .eq("status", "esgotado")
      .order("updated_at", { ascending: true })
      .range(from, from + 999);
    if (!data || data.length === 0) break;
    esgotadosRaw.push(...(data as { id: number; original_price: number; price: number }[]));
    if (data.length < 1000) break;
  }
  if (esgotadosRaw.length > 0) {
    const atualizados = esgotadosRaw.map((p) => {
      // variação de preço: -8% a +10% (semente do dia = preços "novos")
      const fator = 0.92 + rnd() * 0.18;
      const price = Math.round(Number(p.price) * fator * 100) / 100;
      const orig = Math.max(Number(p.original_price) || price, price * 1.15);
      return { id: p.id, price, original_price: orig };
    });
    if (!DRY_RUN) {
      for (let i = 0; i < atualizados.length; i += 500) {
        const batch = atualizados.slice(i, i + 500);
        for (const b of batch) {
          await supabase
            .from("products")
            .update({
              price: b.price,
              original_price: b.original_price,
              status: "ativo",
              updated_at: new Date().toISOString(),
            })
            .eq("id", b.id);
        }
      }
    }
    console.log(`   ${DRY_RUN ? "🔍 (teste) iria reativar" : "✅"} ${atualizados.length} ofertas com preços novos`);
  }

  // 4) confere o total ativo final
  const { count: finais } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("status", "ativo");
  console.log(`\n🎉 Rotação concluída. Ativos agora: ${finais} (meta ~20 mil)`);
}

main();
