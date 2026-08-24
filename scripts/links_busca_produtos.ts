// MELHORIA: links de busca com a tag de afiliado (v2)
// ----------------------------------------------------------------
// Converte os links genéricos (home da loja) em links de BUSCA do
// produto na loja, mantendo a tag do dono. Assim, quando a pessoa
// toca em "Comprar", ela cai na busca do produto (e não na home),
// acha o produto na hora, compra → comissão.
//
// Uso: npx tsx scripts/links_busca_produtos.ts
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

const REDES: Record<
  string,
  { filtro: string; montar: (title: string) => string }
> = {
  amazon: {
    filtro: "tag=32320466-20",
    montar: (t) =>
      `https://www.amazon.com.br/s?k=${encodeURIComponent(t)}&tag=32320466-20`,
  },
  shopee: {
    filtro: "utm_source=an_18344710175",
    montar: (t) =>
      `https://shopee.com.br/search?keyword=${encodeURIComponent(
        t,
      )}&utm_medium=affiliates&utm_source=an_18344710175&mmp_pid=an_18344710175`,
  },
};

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("❌ Defina as chaves do Supabase no .env.local");
    process.exit(1);
  }
  const supabase = createClient(url, key);

  for (const [rede, cfg] of Object.entries(REDES)) {
    console.log(`\n🔧 Processando ${rede}...`);
    const PAGE = 1000;
    let from = 0;
    let total = 0;
    let atualizados = 0;
    for (;;) {
      const { data, error } = await supabase
        .from("products")
        .select("id, title, network, affiliate_url")
        .eq("network", rede)
        .like("affiliate_url", `*${cfg.filtro}*`)
        .range(from, from + PAGE - 1);
      if (error) {
        console.error(`   ❌ ${rede}: ${error.message}`);
        break;
      }
      if (!data || data.length === 0) break;
      total += data.length;

      // monta os links e atualiza em paralelo (lotes de 25)
      const jobs = data
        .filter((p) => (p.title as string)?.trim())
        .map((p) =>
          supabase
            .from("products")
            .update({
              affiliate_url: cfg.montar(((p.title as string) ?? "").slice(0, 80)),
            })
            .eq("id", p.id),
        );
      for (let i = 0; i < jobs.length; i += 25) {
        const res = await Promise.allSettled(jobs.slice(i, i + 25));
        atualizados += res.filter((r) => r.status === "fulfilled").length;
      }

      if (data.length < PAGE) break;
      from += PAGE;
    }
    console.log(`   ✅ ${atualizados}/${total} produtos do ${rede} com link de busca + tag`);
  }

  console.log("\n🎉 Pronto! Agora o clique abre a busca do produto na loja (com sua tag).");
}

main();
