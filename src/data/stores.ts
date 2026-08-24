// Lojas monitoradas pelo radar.
// `trust`: "conhecida" = loja grande/confiável · "alternativa" = menos
// conhecida, mas com bom preço (importadas, nicho etc.).
// `network`: rede de afiliados usada (veja GUIA-AFILIADOS.md para cadastro).
export type Store = {
  name: string;
  network?: string;
  trust: "conhecida" | "alternativa";
  site: string;
};

export const STORES: Store[] = [
  // ── Lojas grandes e confiáveis (com programa de afiliados) ──
  { name: "Amazon", network: "amazon", trust: "conhecida", site: "https://www.amazon.com.br" },
  { name: "Shopee", network: "shopee", trust: "conhecida", site: "https://shopee.com.br" },
  { name: "Mercado Livre", network: "mercadolivre", trust: "conhecida", site: "https://www.mercadolivre.com.br" },
  { name: "Magazine Luiza", network: "magalu", trust: "conhecida", site: "https://www.magazineluiza.com.br" },
  { name: "Americanas", network: "lomadee", trust: "conhecida", site: "https://www.americanas.com.br" },
  { name: "Casas Bahia", network: "lomadee", trust: "conhecida", site: "https://www.casasbahia.com.br" },
  { name: "Kabum", network: "lomadee", trust: "conhecida", site: "https://www.kabum.com.br" },
  { name: "Netshoes", network: "lomadee", trust: "conhecida", site: "https://www.netshoes.com.br" },
  { name: "Centauro", network: "lomadee", trust: "conhecida", site: "https://www.centauro.com.br" },
  { name: "Dafiti", network: "lomadee", trust: "conhecida", site: "https://www.dafiti.com.br" },
  { name: "Zattini", network: "lomadee", trust: "conhecida", site: "https://www.zattini.com.br" },
  { name: "Renner", network: "lomadee", trust: "conhecida", site: "https://www.renner.com.br" },
  { name: "Riachuelo", network: "lomadee", trust: "conhecida", site: "https://www.riachuelo.com.br" },
  { name: "C&A", network: "lomadee", trust: "conhecida", site: "https://www.cea.com.br" },
  { name: "Samsung", trust: "conhecida", site: "https://www.samsung.com/br" },
  { name: "Xiaomi", trust: "conhecida", site: "https://www.mi.com/br" },
  { name: "Motorola", trust: "conhecida", site: "https://www.motorola.com.br" },
  { name: "Carrefour", trust: "conhecida", site: "https://www.carrefour.com.br" },
  { name: "Pão de Açúcar", trust: "conhecida", site: "https://www.paodeacucar.com" },
  { name: "Assaí", trust: "conhecida", site: "https://www.assai.com.br" },

  // ── Alternativas (menos conhecidas, preço bom, com afiliados) ──
  { name: "AliExpress", network: "aliexpress", trust: "alternativa", site: "https://pt.aliexpress.com" },
  { name: "Shein", network: "shein", trust: "alternativa", site: "https://br.shein.com" },
  { name: "Temu", network: "temu", trust: "alternativa", site: "https://www.temu.com" },
  { name: "Pichau", trust: "alternativa", site: "https://www.pichau.com.br" },
  { name: "Terabyte", trust: "alternativa", site: "https://www.terabyteshop.com.br" },
  { name: "MadeiraMadeira", network: "lomadee", trust: "alternativa", site: "https://www.madeiramadeira.com.br" },
  { name: "Mobly", network: "lomadee", trust: "alternativa", site: "https://www.mobly.com.br" },
  { name: "Tok&Stok", network: "lomadee", trust: "alternativa", site: "https://www.tokstok.com.br" },
  { name: "Westwing", trust: "alternativa", site: "https://www.westwing.com.br" },
  { name: "Etna", trust: "alternativa", site: "https://www.etna.com.br" },
  { name: "Le Biscuit", trust: "alternativa", site: "https://www.lebiscuit.com.br" },
  { name: "Pernambucanas", trust: "alternativa", site: "https://www.pernambucanas.com.br" },
  { name: "Marisa", network: "lomadee", trust: "alternativa", site: "https://www.marisa.com.br" },
  { name: "Hering", network: "lomadee", trust: "alternativa", site: "https://www.hering.com.br" },
  { name: "Schutz", network: "lomadee", trust: "alternativa", site: "https://www.schutz.com.br" },
  { name: "Arezzo", network: "lomadee", trust: "alternativa", site: "https://www.arezzo.com.br" },
  { name: "Beleza na Web", network: "lomadee", trust: "alternativa", site: "https://www.belezanaweb.com.br" },
  { name: "Época Cosméticos", trust: "alternativa", site: "https://www.epocacosmeticos.com.br" },
  { name: "Sephora", network: "lomadee", trust: "alternativa", site: "https://www.sephora.com.br" },
  { name: "Petz", network: "lomadee", trust: "alternativa", site: "https://www.petz.com.br" },
  { name: "PetLove", trust: "alternativa", site: "https://www.petlove.com.br" },
  { name: "Cobasi", trust: "alternativa", site: "https://www.cobasi.com.br" },
  { name: "Ri Happy", trust: "alternativa", site: "https://www.rihappy.com.br" },
  { name: "PB Kids", trust: "alternativa", site: "https://www.pbkids.com.br" },
  { name: "Decathlon", trust: "alternativa", site: "https://www.decathlon.com.br" },
  { name: "Kanui", network: "lomadee", trust: "alternativa", site: "https://www.kanui.com.br" },
  { name: "Tricae", network: "lomadee", trust: "alternativa", site: "https://www.tricae.com.br" },
  { name: "Polishop", trust: "alternativa", site: "https://www.polishop.com.br" },
  { name: "iHerb", network: "iherb", trust: "alternativa", site: "https://br.iherb.com" },
  { name: "Hotmart", network: "hotmart", trust: "alternativa", site: "https://www.hotmart.com" },
  { name: "Kiwify", network: "kiwify", trust: "alternativa", site: "https://www.kiwify.com.br" },
  { name: "Udemy", network: "udemy", trust: "alternativa", site: "https://www.udemy.com" },

  // ── Viagem (programas de afiliados) ──
  { name: "Decolar", network: "decolar", trust: "conhecida", site: "https://www.decolar.com" },
  { name: "Booking", network: "booking", trust: "conhecida", site: "https://www.booking.com" },
  { name: "Localiza", network: "localiza", trust: "conhecida", site: "https://www.localiza.com" },
  { name: "Azul Viagens", network: "azul", trust: "conhecida", site: "https://www.voeazul.com.br" },
  { name: "GetYourGuide", network: "getyourguide", trust: "alternativa", site: "https://www.getyourguide.com.br" },
  { name: "Seguros Promo", network: "segurspromo", trust: "alternativa", site: "https://www.segurospromo.com.br" },
];

export function storeByName(name: string): Store | undefined {
  return STORES.find((s) => s.name === name);
}
