// IMPORTADOR DE LINKS DE AFILIADO — 1 comando aplica tudo
// ----------------------------------------------------------------
// Lê o arquivo MEUS-LINKS-AFILIADOS.txt (ou um caminho passado) e:
//  1) Salva cada tag no Supabase (tabela affiliate_configs)
//  2) Materializa os links em TODOS os produtos de cada rede
//     (os antigos e, a partir de agora, os novos já nascem linkados)
//
// Uso:
//   npx tsx scripts/importar_links_afiliados.ts
//   npx tsx scripts/importar_links_afiliados.ts "caminho/do/arquivo.txt"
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
import { extractAffiliateParams, montarLinkAfiliado } from "../src/lib/affiliate";

function parseFile(filePath: string): { rede: string; link: string }[] {
  const raw = fs.readFileSync(filePath, "utf-8");
  const out: { rede: string; link: string }[] = [];
  for (const line of raw.split("\n")) {
    const l = line.trim();
    if (!l || l.startsWith("#")) continue;
    const eq = l.indexOf("=");
    if (eq === -1) continue;
    const rede = l.slice(0, eq).trim().toLowerCase();
    let link = l.slice(eq + 1).trim();
    if (!link || link === "-") continue;
    // suporta o formato "rede = link" e também "rede = link (loja=X)"
    const par = link.match(/\(([^)]+)\)/);
    if (par) link = link.replace(/\([^)]*\)/, "").trim();
    out.push({ rede, link });
    if (par) console.log(`   (observação: ${par[1]})`);
  }
  return out;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("❌ Defina as chaves do Supabase no .env.local");
    process.exit(1);
  }
  const supabase = createClient(url, key);

  const filePath = process.argv[2] ?? path.join(root, "MEUS-LINKS-AFILIADOS.txt");
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Arquivo não encontrado: ${filePath}`);
    process.exit(1);
  }

  const entries = parseFile(filePath);
  console.log(`🔗 ${entries.length} links encontrados no arquivo`);
  if (entries.length === 0) {
    console.log("ℹ️ Nada para importar.");
    return;
  }

  // 1) salva as tags
  let okTags = 0;
  for (const e of entries) {
    const params = extractAffiliateParams(e.link);
    if (Object.keys(params).length === 0) {
      console.log(`   ⚠️ ${e.rede}: não consegui achar parâmetro de afiliado no link (salvando mesmo assim)`);
    }
    const { error } = await supabase.from("affiliate_configs").upsert(
      {
        rede: e.rede,
        link_exemplo: e.link,
        parametros: params,
        ativo: true,
      },
      { onConflict: "rede" },
    );
    if (error) {
      console.error(`   ❌ ${e.rede}: ${error.message}`);
    } else {
      okTags++;
      console.log(`   ✅ ${e.rede}: tag salva (${Object.keys(params).join(", ") || "sem param"})`);
    }
  }
  console.log(`\n✅ ${okTags}/${entries.length} tags salvas no Supabase.`);

  // 2) materializa nos produtos (só os que ainda não têm link manual)
  console.log("\n🔧 Aplicando links nos produtos...");
  const ativas = entries.map((e) => e.rede);
  let atualizados = 0;
  for (const rede of ativas) {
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
        console.error(`   ❌ ${rede}: ${error.message}`);
        break;
      }
      if (!data || data.length === 0) break;
      const entry = entries.find((e) => e.rede === rede)!;
      const params = extractAffiliateParams(entry.link);
      for (const p of data) {
        const link = montarLinkAfiliado({
          affiliateUrl: "",
          store: (p.store as string) ?? "Loja",
          network: rede,
          params,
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
  console.log(`✅ ${atualizados} produtos linkados automaticamente!`);
  console.log("   O app já abre os links com sua tag. Novos produtos entram linkados sozinhos.");
}

main();
