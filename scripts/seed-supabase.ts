// Seed do catálogo gigante para o Supabase (rodar UMA vez após configurar o .env.local)
// Uso: npm run seed
import { config as loadEnv } from "dotenv";
import * as path from "path";
import * as fs from "fs";

// O Next.js lê .env.local automaticamente, mas este script roda separado (tsx),
// então carregamos EXPLICITAMENTE o .env.local (ou .env como alternativa).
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
import { deals } from "../src/data/catalog";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error(
      "❌ Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local",
    );
    console.error("   Verifique se o arquivo .env.local existe na pasta do projeto,");
    console.error("   ao lado do package.json, com o conteúdo do .env.example preenchido.");
    process.exit(1);
  }

  const supabase = createClient(url, key);

  // checa se a tabela existe
  const { error: checkErr } = await supabase.from("products").select("id").limit(1);
  if (checkErr) {
    console.error(
      "❌ Não consegui acessar a tabela 'products'.",
      "Rode o SQL de supabase/schema.sql no SQL Editor do Supabase primeiro.",
    );
    console.error("   Detalhe:", checkErr.message);
    process.exit(1);
  }

  const rows = deals.map((d, i) => ({
    title: d.title,
    store: d.store,
    category: d.category,
    emoji: d.emoji,
    tile: d.tile,
    image: d.image ?? null,
    original_price: d.originalPrice,
    price: d.price,
    coupon: d.coupon ?? null,
    affiliate_url: null, // você preenche no painel com SEU link de afiliado
    network: d.network ?? null,
    badge: d.badge ?? null,
    description: d.description,
    status: "ativo",
    featured: d.featured ?? false,
    sort_order: i,
    units: d.units ?? null,
    delivery: d.delivery ?? null,
    shipping: d.shipping ?? null,
    expires_at: d.expiresAt ?? null,
    group_id: d.groupId ?? null,          // comparador: mesmo produto em várias lojas
    best_price: d.bestPrice ?? false,     // true se é a mais barata do grupo
  }));

  console.log(`📦 Inserindo ${rows.length} produtos no Supabase...`);

  const BATCH = 500;
  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const { error } = await supabase.from("products").insert(batch);
    if (error) {
      console.error(`❌ Erro no lote ${i / BATCH + 1}:`, error.message);
      process.exit(1);
    }
    console.log(`   ✓ lote ${i / BATCH + 1}/${Math.ceil(rows.length / BATCH)} (${batch.length})`);
  }

  console.log("✅ Catálogo carregado! Abra o app (ou /admin) e veja os produtos.");
}

main();
