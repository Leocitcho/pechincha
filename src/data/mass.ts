// ─────────────────────────────────────────────────────────────
//  GERADOR EM MASSA — milhares de produtos a partir de templates
//  Cada template vira N produtos combinando: eixos (cor, tamanho,
//  capacidade) × embalagens (1 un, 5 un, 10 un). Determinístico.
// ─────────────────────────────────────────────────────────────

type MassT = {
  name: string;
  base: number; // preço original base (R$)
  disc: number; // % de desconto
  axes: string; // chave dos eixos de variação (ver AXES)
  coupon?: string;
};

type Variant = { label: string; mult: number };

// Eixos de variação (sufixos aplicados ao nome do produto)
const AXES: Record<string, [string, number][]> = {
  c6: [["preto", 1], ["branco", 1], ["azul", 1], ["verde", 1], ["rosa", 1], ["cinza", 1]],
  c12: [
    ["preto", 1], ["branco", 1], ["azul", 1], ["verde", 1], ["rosa", 1], ["vermelho", 1],
    ["amarelo", 1], ["cinza", 1], ["bege", 1], ["lilás", 1], ["marrom", 1], ["turquesa", 1],
  ],
  sz: [["P", 1], ["M", 1], ["G", 1], ["GG", 1]],
  shoe: [["34", 1], ["35", 1], ["36", 1], ["37", 1], ["38", 1], ["39", 1], ["40", 1], ["41", 1], ["42", 1], ["43", 1]],
  gb: [["64GB", 1], ["128GB", 1.1], ["256GB", 1.2]],
  gb4: [["128GB", 1], ["256GB", 1.15], ["512GB", 1.3], ["1TB", 1.5]],
  ml: [["100ml", 1], ["250ml", 1.4], ["500ml", 1.8], ["1L", 2.4]],
  kg: [["1kg", 1], ["2kg", 1.7], ["5kg", 3.2]],
  n: [[ "", 1]],
};

// Embalagens automáticas por faixa de preço (multiplicam os itens)
function packsFor(base: number): Variant[] {
  if (base < 10) return [{ label: "", mult: 1 }, { label: "5 un", mult: 4 }, { label: "10 un", mult: 7 }];
  if (base < 100) return [{ label: "", mult: 1 }, { label: "2 un", mult: 1.8 }, { label: "5 un", mult: 3.4 }];
  return [{ label: "", mult: 1 }]; // itens caros: sem embalagem múltipla
}

const CAP_AXES = 24; // máximo de combinações de eixos por template
const CAP_TOTAL = 48; // máximo total de variantes por template

export function expandMass(cat: string): { name: string; base: number; disc: number; coupon?: string; variants: Variant[] }[] {
  const out: { name: string; base: number; disc: number; coupon?: string; variants: Variant[] }[] = [];
  for (const t of [...(MASS[cat] ?? []), ...(MASS2[cat] ?? []), ...(MASS3[cat] ?? []), ...(MASS4[cat] ?? []), ...(MASS5[cat] ?? []), ...(MASS6[cat] ?? []), ...(MASS7[cat] ?? [])]) {
    // divide os eixos pelo "+" (ex.: "sz+c6" = tamanho × cor)
    const axes = t.axes.split("+").map((k) => AXES[k.trim()] ?? [["", 1]]);
    // cartesiano dos eixos (com teto)
    let combos: [string, number][][] = [[]];
    for (const opts of axes) {
      const next: [string, number][][] = [];
      for (const c of combos) for (const o of opts) next.push([...c, o]);
      combos = next;
      if (combos.length > CAP_AXES) break;
    }
    const packs = packsFor(t.base);
    const variants: Variant[] = [];
    for (const combo of combos) {
      const suffix = combo.map((c) => c[0]).filter(Boolean).join(" ");
      const mult = combo.reduce((a, c) => a * c[1], 1);
      for (const p of packs) {
        const label = [suffix, p.label].filter(Boolean).join(" ");
        variants.push({ label, mult: mult * p.mult });
        if (variants.length >= CAP_TOTAL) break;
      }
      if (variants.length >= CAP_TOTAL) break;
    }
    if (variants.length === 0) variants.push({ label: "", mult: 1 });
    out.push({ name: t.name, base: t.base, disc: t.disc, coupon: t.coupon, variants });
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
//  TEMPLATES EM MASSA (formato: [nome, preço base, %desc, eixos])
// ─────────────────────────────────────────────────────────────
const MASS: Record<string, MassT[]> = {
  "Celulares": [
    { name: "Cabo USB-C", base: 9.99, disc: 15, axes: "c6" },
    { name: "Cabo Lightning", base: 14.99, disc: 15, axes: "c6" },
    { name: "Capinha de silicone", base: 14.99, disc: 25, axes: "c12" },
    { name: "Película de vidro", base: 12.99, disc: 25, axes: "c6" },
    { name: "Suporte de mesa", base: 12.99, disc: 20, axes: "c6" },
    { name: "Carregador 20W", base: 29.99, disc: 20, axes: "n" },
    { name: "Power bank 10.000mAh", base: 99.99, disc: 25, axes: "c6" },
    { name: "Power bank 20.000mAh", base: 149, disc: 22, axes: "c6" },
    { name: "Suporte veicular", base: 24.99, disc: 20, axes: "c6" },
    { name: "Fone com fio", base: 19.99, disc: 25, axes: "c6" },
    { name: "Ring light 25cm", base: 49.99, disc: 30, axes: "n" },
    { name: "Mochila para notebook", base: 89.99, disc: 30, axes: "c6" },
    { name: "Smartphone Xiaomi Redmi", base: 1199, disc: 20, axes: "gb" },
    { name: "Smartphone Samsung Galaxy A", base: 1299, disc: 18, axes: "gb" },
    { name: "Smartphone Motorola", base: 999, disc: 22, axes: "gb" },
    { name: "Smartphone Poco", base: 1699, disc: 20, axes: "gb" },
    { name: "Smartphone iPhone", base: 3999, disc: 12, axes: "gb" },
    { name: "Smartphone Galaxy S", base: 4299, disc: 15, axes: "gb" },
    { name: "Smartwatch", base: 199, disc: 35, axes: "c6" },
    { name: "Relógio inteligente", base: 129, disc: 35, axes: "c6" },
    { name: "Tablet 10 polegadas", base: 799, disc: 20, axes: "gb" },
    { name: "Tablet 11 polegadas", base: 1499, disc: 18, axes: "gb" },
    { name: "Carregador veicular", base: 19.99, disc: 25, axes: "n" },
    { name: "Suporte articulado", base: 29.99, disc: 20, axes: "n" },
  ],
  "Informática": [
    { name: "Mouse óptico", base: 19.99, disc: 25, axes: "c6" },
    { name: "Mouse sem fio", base: 39.99, disc: 25, axes: "c6" },
    { name: "Mouse gamer RGB", base: 89.99, disc: 30, axes: "c6" },
    { name: "Teclado simples", base: 49.99, disc: 25, axes: "c6" },
    { name: "Teclado sem fio", base: 99.99, disc: 25, axes: "c6" },
    { name: "Teclado mecânico", base: 249, disc: 30, axes: "c6" },
    { name: "Kit teclado e mouse", base: 79.99, disc: 25, axes: "c6" },
    { name: "Webcam HD", base: 59.99, disc: 25, axes: "n" },
    { name: "Webcam Full HD", base: 129, disc: 25, axes: "n" },
    { name: "Headset gamer", base: 149, disc: 30, axes: "c6" },
    { name: "Caixa de som para PC", base: 49.99, disc: 30, axes: "c6" },
    { name: "SSD 240GB", base: 129, disc: 20, axes: "n" },
    { name: "SSD 480GB", base: 249, disc: 20, axes: "n" },
    { name: "SSD 1TB", base: 449, disc: 18, axes: "n" },
    { name: "HD externo 1TB", base: 399, disc: 18, axes: "n" },
    { name: "Pendrive 32GB", base: 29.99, disc: 25, axes: "c6" },
    { name: "Pendrive 64GB", base: 49.99, disc: 25, axes: "c6" },
    { name: "Roteador Wi-Fi", base: 149, disc: 25, axes: "n" },
    { name: "Monitor 22 polegadas", base: 599, disc: 20, axes: "n" },
    { name: "Monitor 24 polegadas", base: 749, disc: 18, axes: "n" },
    { name: "Monitor 27 polegadas", base: 999, disc: 18, axes: "n" },
    { name: "Notebook Celeron", base: 1899, disc: 18, axes: "gb" },
    { name: "Notebook i3", base: 2299, disc: 16, axes: "gb" },
    { name: "Notebook i5", base: 2799, disc: 15, axes: "gb" },
    { name: "Notebook i7", base: 3999, disc: 14, axes: "gb" },
    { name: "Notebook gamer", base: 5299, disc: 12, axes: "gb" },
    { name: "Impressora multifuncional", base: 449, disc: 20, axes: "n" },
    { name: "Mesa digitalizadora", base: 199, disc: 25, axes: "n" },
    { name: "Memória RAM 8GB", base: 149, disc: 15, axes: "n" },
    { name: "Memória RAM 16GB", base: 299, disc: 15, axes: "n" },
    { name: "Gabinete gamer", base: 249, disc: 20, axes: "c6" },
    { name: "Fonte ATX 500W", base: 199, disc: 20, axes: "n" },
    { name: "Placa de vídeo GTX", base: 1299, disc: 15, axes: "gb4" },
    { name: "Placa de vídeo RTX", base: 2499, disc: 12, axes: "gb4" },
  ],
  "Áudio": [
    { name: "Fone intra-auricular", base: 14.99, disc: 30, axes: "c6" },
    { name: "Fone TWS", base: 49.99, disc: 35, axes: "c6" },
    { name: "Fone TWS com cancelamento", base: 129, disc: 30, axes: "c6" },
    { name: "Fone over-ear", base: 89.99, disc: 30, axes: "c6" },
    { name: "Headset com microfone", base: 119, disc: 30, axes: "c6" },
    { name: "Caixa de som Bluetooth mini", base: 39.99, disc: 30, axes: "c6" },
    { name: "Caixa de som Bluetooth", base: 99.99, disc: 25, axes: "c6" },
    { name: "Caixa de som 50W", base: 199, disc: 25, axes: "c6" },
    { name: "Soundbar", base: 299, disc: 22, axes: "n" },
    { name: "Microfone condensador", base: 99.99, disc: 20, axes: "n" },
    { name: "Microfone studio", base: 199, disc: 15, axes: "n" },
    { name: "Cabo P2 3 metros", base: 9.99, disc: 20, axes: "n" },
    { name: "Fone infantil", base: 29.99, disc: 25, axes: "c6" },
    { name: "Suporte de fone", base: 24.99, disc: 25, axes: "c6" },
  ],
  "Games": [
    { name: "Capa de controle", base: 29.99, disc: 25, axes: "c6" },
    { name: "Controle sem fio", base: 199, disc: 30, axes: "c6" },
    { name: "Controle pro", base: 349, disc: 25, axes: "c6" },
    { name: "Jogo físico", base: 249, disc: 20, axes: "n" },
    { name: "Cadeira gamer", base: 699, disc: 25, axes: "c6" },
    { name: "Mesa gamer", base: 499, disc: 25, axes: "n" },
    { name: "Suporte de TV 32-70", base: 99.99, disc: 30, axes: "n" },
    { name: "Pistola de gel", base: 149, disc: 25, axes: "n" },
    { name: "Console PlayStation 5", base: 3999, disc: 12, axes: "n" },
    { name: "Console Xbox Series S", base: 2249, disc: 10, axes: "n" },
    { name: "Console Nintendo Switch", base: 1899, disc: 10, axes: "n" },
    { name: "Fone gamer RGB", base: 129, disc: 25, axes: "c6" },
    { name: "Teclado gamer", base: 179, disc: 25, axes: "c6" },
    { name: "Controle infantil", base: 49.99, disc: 30, axes: "c6" },
  ],
  "TV & Vídeo": [
    { name: "Smart TV 32 polegadas", base: 999, disc: 20, axes: "n" },
    { name: "Smart TV 43 polegadas", base: 1699, disc: 18, axes: "n" },
    { name: "Smart TV 50 polegadas", base: 2199, disc: 17, axes: "n" },
    { name: "Smart TV 55 polegadas", base: 2599, disc: 16, axes: "n" },
    { name: "Smart TV 65 polegadas", base: 3799, disc: 15, axes: "n" },
    { name: "TV Box Android", base: 129, disc: 30, axes: "n" },
    { name: "Projetor Full HD", base: 799, disc: 25, axes: "n" },
    { name: "Projetor 4K", base: 1499, disc: 20, axes: "n" },
    { name: "Suporte de parede", base: 79.99, disc: 30, axes: "n" },
    { name: "Antena digital", base: 49.99, disc: 25, axes: "n" },
    { name: "Cabo HDMI 2m", base: 19.99, disc: 20, axes: "n" },
    { name: "Cabo HDMI 5m", base: 34.99, disc: 20, axes: "n" },
    { name: "Streaming stick", base: 199, disc: 25, axes: "n" },
  ],
  "Eletrodomésticos": [
    { name: "Ventilador de mesa", base: 149, disc: 25, axes: "n" },
    { name: "Ventilador turbo", base: 249, disc: 20, axes: "n" },
    { name: "Ferro de passar", base: 99.99, disc: 20, axes: "n" },
    { name: "Aspirador de pó", base: 349, disc: 20, axes: "n" },
    { name: "Aspirador robô", base: 899, disc: 20, axes: "n" },
    { name: "Cafeteira elétrica", base: 199, disc: 20, axes: "n" },
    { name: "Liquidificador", base: 149, disc: 20, axes: "n" },
    { name: "Micro-ondas 20L", base: 449, disc: 18, axes: "n" },
    { name: "Micro-ondas 30L", base: 599, disc: 18, axes: "n" },
    { name: "Fogão 4 bocas", base: 999, disc: 15, axes: "n" },
    { name: "Geladeira 260L", base: 2199, disc: 12, axes: "n" },
    { name: "Geladeira 375L", base: 2799, disc: 12, axes: "n" },
    { name: "Máquina de lavar 10kg", base: 1899, disc: 12, axes: "n" },
    { name: "Máquina de lavar 13kg", base: 2399, disc: 12, axes: "n" },
    { name: "Lava e seca", base: 2999, disc: 10, axes: "n" },
    { name: "Purificador de água", base: 399, disc: 20, axes: "n" },
    { name: "Torradeira", base: 99.99, disc: 20, axes: "n" },
    { name: "Sanduicheira", base: 79.99, disc: 20, axes: "n" },
    { name: "Bebedouro", base: 599, disc: 18, axes: "n" },
  ],
  "Casa & Cozinha": [
    { name: "Esponja de cozinha", base: 5.99, disc: 15, axes: "c6" },
    { name: "Pano de microfibra", base: 9.99, disc: 15, axes: "c6" },
    { name: "Luva de cozinha", base: 9.99, disc: 15, axes: "c6" },
    { name: "Pegador de silicone", base: 12.99, disc: 15, axes: "c6" },
    { name: "Jogo de facas", base: 49.99, disc: 25, axes: "n" },
    { name: "Tábua de corte", base: 24.99, disc: 20, axes: "c6" },
    { name: "Potes herméticos", base: 29.99, disc: 20, axes: "n" },
    { name: "Air fryer 3,5L", base: 399, disc: 20, axes: "n" },
    { name: "Air fryer 5L", base: 499, disc: 18, axes: "n" },
    { name: "Air fryer 8L", base: 699, disc: 18, axes: "n" },
    { name: "Panela antiaderente", base: 99.99, disc: 20, axes: "n" },
    { name: "Jogo de panelas", base: 249, disc: 20, axes: "n" },
    { name: "Cafeteira italiana", base: 49.99, disc: 20, axes: "n" },
    { name: "Coador de café", base: 9.99, disc: 10, axes: "n" },
    { name: "Jogo de copos", base: 24.99, disc: 20, axes: "n" },
    { name: "Jogo de talheres", base: 49.99, disc: 25, axes: "n" },
    { name: "Organizador de gaveta", base: 19.99, disc: 25, axes: "n" },
    { name: "Escorredor de louça", base: 39.99, disc: 20, axes: "n" },
    { name: "Balança de cozinha", base: 29.99, disc: 20, axes: "n" },
    { name: "Peneira", base: 14.99, disc: 15, axes: "n" },
  ],
  "Móveis & Decoração": [
    { name: "Luminária de mesa", base: 79.99, disc: 30, axes: "c6" },
    { name: "Luminária de teto", base: 149, disc: 25, axes: "n" },
    { name: "Tapete 1,5m", base: 99.99, disc: 30, axes: "c6" },
    { name: "Tapete 2x3m", base: 249, disc: 25, axes: "c6" },
    { name: "Cortina", base: 89.99, disc: 30, axes: "c6" },
    { name: "Espelho de parede", base: 99.99, disc: 25, axes: "n" },
    { name: "Quadro decorativo", base: 39.99, disc: 30, axes: "c6" },
    { name: "Adesivo de parede", base: 19.99, disc: 25, axes: "c6" },
    { name: "Sofá 2 lugares", base: 1299, disc: 20, axes: "c6" },
    { name: "Sofá retrátil", base: 1899, disc: 18, axes: "c6" },
    { name: "Cadeira de escritório", base: 549, disc: 25, axes: "c6" },
    { name: "Mesa de escritório", base: 799, disc: 20, axes: "n" },
    { name: "Guarda-roupa", base: 1299, disc: 18, axes: "n" },
    { name: "Cama box", base: 899, disc: 18, axes: "n" },
    { name: "Estante", base: 599, disc: 22, axes: "c6" },
    { name: "Mesa de jantar", base: 999, disc: 18, axes: "n" },
    { name: "Almofada", base: 29.99, disc: 30, axes: "c12" },
    { name: "Manta", base: 59.99, disc: 30, axes: "c12" },
    { name: "Jogo de lençol", base: 89.99, disc: 25, axes: "c6" },
    { name: "Cortina blackout", base: 99.99, disc: 25, axes: "c6" },
  ],
  "Vestuário": [
    { name: "Camiseta básica", base: 19.99, disc: 25, axes: "sz+c6" },
    { name: "Camisa social", base: 59.99, disc: 25, axes: "sz+c6" },
    { name: "Calça jeans", base: 79.99, disc: 25, axes: "sz+c6" },
    { name: "Calça legging", base: 39.99, disc: 30, axes: "sz+c6" },
    { name: "Short", base: 29.99, disc: 30, axes: "sz+c6" },
    { name: "Vestido", base: 59.99, disc: 30, axes: "sz+c6" },
    { name: "Saia", base: 39.99, disc: 30, axes: "sz+c6" },
    { name: "Blusa de moletom", base: 69.99, disc: 25, axes: "sz+c6" },
    { name: "Jaqueta", base: 129, disc: 25, axes: "sz+c6" },
    { name: "Casaco", base: 199, disc: 20, axes: "sz+c6" },
    { name: "Pijama", base: 49.99, disc: 30, axes: "sz+c6" },
    { name: "Roupa íntima", base: 39.99, disc: 30, axes: "sz+c6" },
    { name: "Meias", base: 19.99, disc: 25, axes: "c12" },
    { name: "Cinto", base: 24.99, disc: 25, axes: "c6" },
    { name: "Touca de inverno", base: 14.99, disc: 25, axes: "c12" },
    { name: "Cachecol", base: 19.99, disc: 25, axes: "c12" },
    { name: "Boné", base: 29.99, disc: 25, axes: "c6" },
    { name: "Chinelo", base: 24.99, disc: 30, axes: "sz+c6" },
  ],
  "Calçados": [
    { name: "Chinelo", base: 24.99, disc: 30, axes: "shoe+c6" },
    { name: "Tênis casual", base: 99.99, disc: 25, axes: "shoe+c6" },
    { name: "Tênis de corrida", base: 129, disc: 25, axes: "shoe+c6" },
    { name: "Tênis importado", base: 59.99, disc: 30, axes: "shoe+c6" },
    { name: "Bota", base: 149, disc: 25, axes: "shoe+c6" },
    { name: "Sapato social", base: 119, disc: 25, axes: "shoe+c6" },
    { name: "Sandália", base: 49.99, disc: 30, axes: "shoe+c6" },
    { name: "Sapatilha", base: 59.99, disc: 30, axes: "shoe+c6" },
  ],
  "Beleza": [
    { name: "Lixa de unha", base: 2.49, disc: 20, axes: "c6" },
    { name: "Pente desembaraçador", base: 4.99, disc: 20, axes: "c6" },
    { name: "Escova de cabelo", base: 9.99, disc: 20, axes: "c6" },
    { name: "Kit esponjas de maquiagem", base: 12.99, disc: 20, axes: "c6" },
    { name: "Elásticos de cabelo", base: 7.99, disc: 20, axes: "c12" },
    { name: "Presilhas", base: 5.99, disc: 20, axes: "c12" },
    { name: "Touca de banho", base: 6.99, disc: 15, axes: "c6" },
    { name: "Creme hidratante", base: 24.99, disc: 25, axes: "ml" },
    { name: "Sérum facial", base: 39.99, disc: 25, axes: "ml" },
    { name: "Shampoo", base: 19.99, disc: 20, axes: "ml" },
    { name: "Condicionador", base: 19.99, disc: 20, axes: "ml" },
    { name: "Perfume importado", base: 129, disc: 25, axes: "ml" },
    { name: "Batom", base: 14.99, disc: 25, axes: "c12" },
    { name: "Esmalte", base: 7.99, disc: 25, axes: "c12" },
    { name: "Kit de maquiagem", base: 49.99, disc: 30, axes: "n" },
    { name: "Barbeador elétrico", base: 49.99, disc: 25, axes: "n" },
    { name: "Secador de cabelo", base: 99.99, disc: 20, axes: "n" },
    { name: "Prancha de cabelo", base: 129, disc: 20, axes: "n" },
    { name: "Kit de unhas", base: 19.99, disc: 30, axes: "c6" },
  ],
  "Saúde & Bem-estar": [
    { name: "Pote de remédios", base: 9.99, disc: 15, axes: "c6" },
    { name: "Bandagem elástica", base: 9.99, disc: 15, axes: "c6" },
    { name: "Curativo", base: 5.99, disc: 15, axes: "c6" },
    { name: "Protetor auricular", base: 6.99, disc: 15, axes: "c6" },
    { name: "Termômetro digital", base: 19.99, disc: 20, axes: "n" },
    { name: "Medidor de pressão", base: 99.99, disc: 20, axes: "n" },
    { name: "Balança digital", base: 59.99, disc: 20, axes: "n" },
    { name: "Esteira elétrica", base: 1599, disc: 20, axes: "n" },
    { name: "Bicicleta ergométrica", base: 899, disc: 20, axes: "n" },
    { name: "Massageador de pescoço", base: 79.99, disc: 30, axes: "n" },
    { name: "Colchonete", base: 29.99, disc: 25, axes: "c6" },
    { name: "Faixa elástica", base: 14.99, disc: 20, axes: "c6" },
    { name: "Kit halteres", base: 99.99, disc: 25, axes: "n" },
    { name: "Kit pesas", base: 199, disc: 20, axes: "n" },
  ],
  "Esportes": [
    { name: "Bola de futebol", base: 49.99, disc: 25, axes: "n" },
    { name: "Bola society", base: 59.99, disc: 25, axes: "n" },
    { name: "Bola de basquete", base: 79.99, disc: 20, axes: "n" },
    { name: "Caneleira", base: 19.99, disc: 25, axes: "c6" },
    { name: "Meias esportivas", base: 19.99, disc: 25, axes: "c12" },
    { name: "Camisa de time", base: 89.99, disc: 20, axes: "sz+c6" },
    { name: "Short de treino", base: 29.99, disc: 25, axes: "sz+c6" },
    { name: "Garrafa squeeze", base: 14.99, disc: 20, axes: "c6" },
    { name: "Mochila esportiva", base: 59.99, disc: 25, axes: "c6" },
    { name: "Corda de pular", base: 19.99, disc: 25, axes: "c6" },
    { name: "Bicicleta aro 29", base: 1499, disc: 15, axes: "n" },
    { name: "Skate", base: 199, disc: 20, axes: "c6" },
    { name: "Patins", base: 299, disc: 20, axes: "c6" },
    { name: "Tapete de yoga", base: 39.99, disc: 25, axes: "c6" },
  ],
  "Pet": [
    { name: "Bolinha para pet", base: 5.99, disc: 15, axes: "c6" },
    { name: "Sache para gato", base: 5.99, disc: 15, axes: "c6" },
    { name: "Petisco", base: 9.99, disc: 15, axes: "c6" },
    { name: "Tigela", base: 14.99, disc: 20, axes: "c6" },
    { name: "Bebedouro", base: 24.99, disc: 20, axes: "c6" },
    { name: "Arranhador para gatos", base: 49.99, disc: 25, axes: "n" },
    { name: "Cama para pet", base: 59.99, disc: 25, axes: "c6" },
    { name: "Comedouro automático", base: 129, disc: 25, axes: "n" },
    { name: "Ração 1kg", base: 24.99, disc: 15, axes: "kg" },
    { name: "Ração 10kg", base: 129, disc: 15, axes: "kg" },
    { name: "Ração premium", base: 199, disc: 12, axes: "kg" },
    { name: "Shampoo para pet", base: 19.99, disc: 20, axes: "ml" },
    { name: "Brinquedo interativo", base: 29.99, disc: 25, axes: "c6" },
    { name: "Guia para pet", base: 19.99, disc: 25, axes: "c6" },
  ],
  "Brinquedos": [
    { name: "Pião de madeira", base: 2.49, disc: 20, axes: "c6" },
    { name: "Adesivos infantis", base: 2.49, disc: 15, axes: "c6" },
    { name: "Bolinhas de gude", base: 4.99, disc: 15, axes: "c6" },
    { name: "Massinha", base: 7.99, disc: 15, axes: "c6" },
    { name: "Bexigas", base: 5.99, disc: 15, axes: "c12" },
    { name: "Bola de plástico", base: 9.99, disc: 20, axes: "c6" },
    { name: "Carrinho", base: 19.99, disc: 20, axes: "c6" },
    { name: "Boneca", base: 49.99, disc: 20, axes: "c6" },
    { name: "Urso de pelúcia", base: 39.99, disc: 25, axes: "c6" },
    { name: "Quebra-cabeça", base: 24.99, disc: 25, axes: "n" },
    { name: "Jogo de tabuleiro", base: 49.99, disc: 25, axes: "n" },
    { name: "Blocos de montar", base: 99.99, disc: 20, axes: "n" },
    { name: "Boneco de ação", base: 29.99, disc: 25, axes: "c6" },
    { name: "Kit fantasia", base: 39.99, disc: 25, axes: "c6" },
    { name: "Pelúcia média", base: 29.99, disc: 25, axes: "c12" },
    { name: "Casa de boneca", base: 129, disc: 20, axes: "n" },
    { name: "Carrinho controle remoto", base: 79.99, disc: 25, axes: "c6" },
  ],
  "Bebês": [
    { name: "Fraldas descartáveis", base: 39.99, disc: 15, axes: "sz" },
    { name: "Kit mamadeira", base: 49.99, disc: 20, axes: "n" },
    { name: "Chupeta", base: 14.99, disc: 20, axes: "c6" },
    { name: "Body", base: 19.99, disc: 25, axes: "sz+c6" },
    { name: "Cueiro", base: 9.99, disc: 20, axes: "c6" },
    { name: "Babador", base: 12.99, disc: 20, axes: "c6" },
    { name: "Carrinho de bebê", base: 699, disc: 20, axes: "c6" },
    { name: "Berço", base: 899, disc: 18, axes: "n" },
    { name: "Cadeira de carro", base: 799, disc: 18, axes: "n" },
    { name: "Bebê conforto", base: 499, disc: 20, axes: "c6" },
    { name: "Andador", base: 149, disc: 20, axes: "n" },
    { name: "Mordedor", base: 9.99, disc: 20, axes: "c6" },
    { name: "Sapatinho", base: 24.99, disc: 25, axes: "sz+c6" },
    { name: "Conjunto 3 peças", base: 49.99, disc: 25, axes: "sz+c6" },
  ],
  "Ferramentas": [
    { name: "Fita isolante", base: 7.99, disc: 15, axes: "c6" },
    { name: "Parafusos", base: 12.99, disc: 15, axes: "c6" },
    { name: "Chaves hex", base: 14.99, disc: 15, axes: "c6" },
    { name: "Martelo", base: 24.99, disc: 20, axes: "n" },
    { name: "Alicate", base: 29.99, disc: 20, axes: "n" },
    { name: "Chave de fenda", base: 19.99, disc: 20, axes: "c6" },
    { name: "Furadeira de impacto", base: 149, disc: 25, axes: "n" },
    { name: "Parafusadeira", base: 129, disc: 25, axes: "n" },
    { name: "Serra", base: 199, disc: 20, axes: "n" },
    { name: "Trena", base: 14.99, disc: 20, axes: "n" },
    { name: "Nível laser", base: 49.99, disc: 20, axes: "n" },
    { name: "Caixa de ferramentas", base: 79.99, disc: 25, axes: "n" },
    { name: "Luvas de trabalho", base: 14.99, disc: 20, axes: "c6" },
    { name: "Óculos de proteção", base: 19.99, disc: 20, axes: "c6" },
  ],
  "Automotivo": [
    { name: "Pasta de polir", base: 9.99, disc: 15, axes: "n" },
    { name: "Limpa-vidros automotivo", base: 8.99, disc: 15, axes: "n" },
    { name: "Cera automotiva", base: 24.99, disc: 20, axes: "n" },
    { name: "Capa de banco", base: 49.99, disc: 25, axes: "c6" },
    { name: "Tapete automotivo", base: 39.99, disc: 25, axes: "c6" },
    { name: "Organizador de porta-malas", base: 24.99, disc: 25, axes: "c6" },
    { name: "Carregador veicular", base: 19.99, disc: 25, axes: "n" },
    { name: "Suporte de celular", base: 29.99, disc: 25, axes: "c6" },
    { name: "Pneu", base: 349, disc: 15, axes: "n" },
    { name: "Bateria automotiva", base: 449, disc: 15, axes: "n" },
    { name: "Óleo de motor 1L", base: 39.99, disc: 15, axes: "ml" },
    { name: "Limpador de para-brisa", base: 19.99, disc: 20, axes: "n" },
    { name: "Escova de lavar", base: 29.99, disc: 20, axes: "n" },
  ],
  "Livros & Papelaria": [
    { name: "Caneta esferográfica", base: 1.99, disc: 10, axes: "c12" },
    { name: "Caneta marca-texto", base: 1.99, disc: 10, axes: "c6" },
    { name: "Lápis", base: 1.99, disc: 10, axes: "c6" },
    { name: "Borracha", base: 2.49, disc: 20, axes: "c6" },
    { name: "Apontador", base: 2.49, disc: 20, axes: "c6" },
    { name: "Corretivo", base: 3.99, disc: 15, axes: "n" },
    { name: "Régua", base: 2.99, disc: 15, axes: "c6" },
    { name: "Caderno 48 folhas", base: 6.99, disc: 15, axes: "c12" },
    { name: "Caderno 96 folhas", base: 9.99, disc: 15, axes: "c12" },
    { name: "Caderno 200 folhas", base: 14.99, disc: 15, axes: "c12" },
    { name: "Mochila escolar", base: 49.99, disc: 25, axes: "c6" },
    { name: "Lápis de cor", base: 12.99, disc: 15, axes: "c6" },
    { name: "Canetinhas", base: 14.99, disc: 15, axes: "c6" },
    { name: "Tinta guache", base: 9.99, disc: 15, axes: "c6" },
    { name: "Papel sulfite", base: 19.99, disc: 15, axes: "n" },
    { name: "Envelopes", base: 9.99, disc: 15, axes: "n" },
    { name: "Clipes", base: 4.99, disc: 15, axes: "c6" },
    { name: "Grampeador", base: 14.99, disc: 15, axes: "n" },
    { name: "Agenda", base: 19.99, disc: 20, axes: "c6" },
    { name: "Livro best-seller", base: 39.99, disc: 20, axes: "n" },
    { name: "Box de livros", base: 99.99, disc: 25, axes: "n" },
    { name: "Kindle", base: 449, disc: 15, axes: "n" },
    { name: "Giz de cera", base: 2.49, disc: 15, axes: "c12" },
    { name: "Piloto colorido", base: 1.99, disc: 10, axes: "c6" },
  ],
  "Mercado & Bebidas": [
    { name: "Bala de goma", base: 1.99, disc: 10, axes: "c6" },
    { name: "Chocolate 90g", base: 7.99, disc: 15, axes: "n" },
    { name: "Chocolate 1kg", base: 29.99, disc: 15, axes: "n" },
    { name: "Salgadinho de batata", base: 4.99, disc: 10, axes: "c6" },
    { name: "Refrigerante lata", base: 3.99, disc: 10, axes: "c6" },
    { name: "Refrigerante 2L", base: 8.99, disc: 10, axes: "c6" },
    { name: "Achocolatado", base: 6.49, disc: 15, axes: "n" },
    { name: "Café torrado", base: 9.99, disc: 10, axes: "kg" },
    { name: "Azeite extravirgem", base: 24.99, disc: 15, axes: "n" },
    { name: "Arroz 5kg", base: 24.99, disc: 10, axes: "n" },
    { name: "Feijão 1kg", base: 9.99, disc: 10, axes: "n" },
    { name: "Óleo de soja", base: 8.99, disc: 10, axes: "n" },
    { name: "Leite em pó", base: 24.99, disc: 10, axes: "n" },
    { name: "Energético", base: 9.99, disc: 10, axes: "c6" },
    { name: "Suco 1L", base: 6.99, disc: 10, axes: "c6" },
    { name: "Queijo ralado", base: 9.99, disc: 10, axes: "n" },
    { name: "Biscoito", base: 4.99, disc: 10, axes: "c6" },
    { name: "Cereais", base: 14.99, disc: 15, axes: "n" },
  ],
  "Jardim & Piscina": [
    { name: "Sementes de hortaliças", base: 3.99, disc: 10, axes: "c12" },
    { name: "Luvas de jardinagem", base: 9.99, disc: 15, axes: "c6" },
    { name: "Regador", base: 14.99, disc: 15, axes: "c6" },
    { name: "Mangueira 30m", base: 29.99, disc: 15, axes: "n" },
    { name: "Vasos para plantas", base: 24.99, disc: 20, axes: "c6" },
    { name: "Terra adubada", base: 14.99, disc: 15, axes: "kg" },
    { name: "Kit de jardinagem", base: 39.99, disc: 20, axes: "n" },
    { name: "Boia inflável", base: 24.99, disc: 20, axes: "c6" },
    { name: "Piscina 3.000L", base: 299, disc: 15, axes: "n" },
    { name: "Piscina 5.000L", base: 449, disc: 15, axes: "n" },
    { name: "Filtro de piscina", base: 199, disc: 15, axes: "n" },
    { name: "Cortador de grama", base: 599, disc: 15, axes: "n" },
    { name: "Churrasqueira portátil", base: 129, disc: 20, axes: "n" },
    { name: "Luz solar de jardim", base: 39.99, disc: 25, axes: "c6" },
  ],
  "Malas & Viagem": [
    { name: "Mochila de viagem", base: 89.99, disc: 25, axes: "c6" },
    { name: "Mala 20kg", base: 199, disc: 25, axes: "c6" },
    { name: "Mala 30kg", base: 299, disc: 20, axes: "c6" },
    { name: "Necessaire", base: 24.99, disc: 25, axes: "c6" },
    { name: "Kit adaptador de tomada", base: 49.99, disc: 25, axes: "n" },
    { name: "Travesseiro de pescoço", base: 39.99, disc: 25, axes: "c6" },
    { name: "Organizadores de mala", base: 29.99, disc: 20, axes: "c6" },
    { name: "Fecho de mala", base: 14.99, disc: 20, axes: "c6" },
  ],
  "Relógios & Acessórios": [
    { name: "Pulseira", base: 19.99, disc: 25, axes: "c12" },
    { name: "Relógio", base: 49.99, disc: 25, axes: "c6" },
    { name: "Relógio premium", base: 199, disc: 20, axes: "c6" },
    { name: "Smartwatch", base: 129, disc: 30, axes: "c6" },
    { name: "Bolsa", base: 99.99, disc: 25, axes: "c6" },
    { name: "Carteira", base: 39.99, disc: 25, axes: "c6" },
    { name: "Chaveiro", base: 9.99, disc: 25, axes: "c12" },
    { name: "Mochila urbana", base: 79.99, disc: 25, axes: "c6" },
  ],
  "Ótica": [
    { name: "Óculos de sol", base: 39.99, disc: 30, axes: "c6" },
    { name: "Óculos polarizado", base: 79.99, disc: 25, axes: "c6" },
    { name: "Óculos de grau", base: 149, disc: 20, axes: "c6" },
    { name: "Lentes de contato", base: 49.99, disc: 15, axes: "c6" },
    { name: "Estojo de óculos", base: 14.99, disc: 20, axes: "c6" },
    { name: "Flanela para óculos", base: 9.99, disc: 15, axes: "c6" },
  ],
};

// ─────────────────────────────────────────────────────────────
//  MASS2 — lote extra de itens baratos (R$1,99 a R$9,99)
// ─────────────────────────────────────────────────────────────
const MASS2: Record<string, MassT[]> = {
  "Livros & Papelaria": [
    { name: "Caneta gel", base: 1.99, disc: 10, axes: "c12" },
    { name: "Caneta hidrográfica", base: 1.99, disc: 10, axes: "c12" },
    { name: "Lápis de cor sortido", base: 2.49, disc: 15, axes: "c12" },
    { name: "Giz de lousa", base: 2.49, disc: 15, axes: "c6" },
    { name: "Cola bastão", base: 2.99, disc: 15, axes: "c6" },
    { name: "Tesoura escolar", base: 4.99, disc: 20, axes: "c6" },
    { name: "Estojo", base: 5.99, disc: 20, axes: "c6" },
    { name: "Lancheira", base: 9.99, disc: 20, axes: "c6" },
    { name: "Marcadores de página", base: 2.49, disc: 15, axes: "c12" },
    { name: "Cartolina", base: 3.99, disc: 15, axes: "c12" },
    { name: "Fita adesiva", base: 4.99, disc: 15, axes: "c6" },
    { name: "Cola branca", base: 4.99, disc: 15, axes: "c6" },
    { name: "Caderno brochura", base: 5.99, disc: 15, axes: "c12" },
    { name: "Pasta sanfonada", base: 8.99, disc: 20, axes: "c6" },
    { name: "Lapiseira", base: 4.99, disc: 15, axes: "c6" },
  ],
  "Mercado & Bebidas": [
    { name: "Chiclete", base: 1.99, disc: 10, axes: "c6" },
    { name: "Pirulito", base: 1.99, disc: 10, axes: "c12" },
    { name: "Pipoca de micro-ondas", base: 3.99, disc: 10, axes: "c6" },
    { name: "Macarrão instantâneo", base: 2.99, disc: 10, axes: "c6" },
    { name: "Molho de tomate", base: 3.99, disc: 10, axes: "c6" },
    { name: "Milho de pipoca", base: 4.99, disc: 10, axes: "c6" },
    { name: "Gelatina", base: 4.99, disc: 10, axes: "c6" },
    { name: "Tempero pronto", base: 5.99, disc: 10, axes: "c6" },
    { name: "Água com gás", base: 3.99, disc: 10, axes: "c6" },
    { name: "Suco em pó", base: 2.99, disc: 10, axes: "c12" },
    { name: "Creme de leite", base: 4.99, disc: 10, axes: "c6" },
    { name: "Catchup", base: 7.99, disc: 10, axes: "c6" },
    { name: "Maionese", base: 7.99, disc: 10, axes: "c6" },
    { name: "Bala azedinha", base: 1.99, disc: 10, axes: "c6" },
  ],
  "Beleza": [
    { name: "Esmalte mini", base: 1.99, disc: 15, axes: "c12" },
    { name: "Batom matte", base: 4.99, disc: 20, axes: "c12" },
    { name: "Esponja facial", base: 4.99, disc: 20, axes: "c6" },
    { name: "Sombra compacta", base: 5.99, disc: 20, axes: "c12" },
    { name: "Rímel", base: 7.99, disc: 20, axes: "c6" },
    { name: "Delineador", base: 5.99, disc: 20, axes: "c6" },
    { name: "Base líquida", base: 9.99, disc: 20, axes: "c6" },
    { name: "Esponja de banho", base: 4.99, disc: 20, axes: "c6" },
    { name: "Bucha vegetal", base: 5.99, disc: 15, axes: "c6" },
    { name: "Pinça para sobrancelha", base: 4.99, disc: 15, axes: "c6" },
    { name: "Unha postiça", base: 6.99, disc: 20, axes: "c6" },
  ],
  "Brinquedos": [
    { name: "Pipa", base: 3.99, disc: 15, axes: "c12" },
    { name: "Bolinha de sabão", base: 2.99, disc: 15, axes: "c6" },
    { name: "Apito", base: 2.99, disc: 15, axes: "c6" },
    { name: "Ioiô", base: 3.99, disc: 15, axes: "c6" },
    { name: "Boneco de borracha", base: 4.99, disc: 20, axes: "c6" },
    { name: "Carrinho pequeno", base: 5.99, disc: 20, axes: "c6" },
    { name: "Bola de futebol mini", base: 9.99, disc: 20, axes: "c6" },
    { name: "Massinha de modelar", base: 6.99, disc: 15, axes: "c12" },
  ],
  "Casa & Cozinha": [
    { name: "Copo descartável", base: 4.99, disc: 15, axes: "c6" },
    { name: "Prato descartável", base: 4.99, disc: 15, axes: "c6" },
    { name: "Palito de dente", base: 2.99, disc: 15, axes: "c6" },
    { name: "Papel toalha", base: 5.99, disc: 15, axes: "c6" },
    { name: "Guardanapo", base: 3.99, disc: 15, axes: "c6" },
    { name: "Saca-rolhas", base: 6.99, disc: 15, axes: "c6" },
    { name: "Abridor de latas", base: 7.99, disc: 15, axes: "c6" },
    { name: "Porta-sabão", base: 5.99, disc: 20, axes: "c6" },
    { name: "Prendedor de roupa", base: 4.99, disc: 15, axes: "c6" },
    { name: "Cesto de lixo pequeno", base: 9.99, disc: 20, axes: "c6" },
  ],
  "Pet": [
    { name: "Brinquedo de borracha", base: 4.99, disc: 15, axes: "c6" },
    { name: "Osso de nylon", base: 5.99, disc: 15, axes: "c6" },
    { name: "Bolinha de tênis pet", base: 5.99, disc: 15, axes: "c6" },
    { name: "Ração sachê", base: 4.99, disc: 15, axes: "c6" },
    { name: "Areia higiênica", base: 9.99, disc: 15, axes: "kg" },
  ],
  "Ferramentas": [
    { name: "Abraçadeira de nylon", base: 4.99, disc: 15, axes: "c6" },
    { name: "Buchas e parafusos", base: 5.99, disc: 15, axes: "c6" },
    { name: "Fita crepe", base: 6.99, disc: 15, axes: "c6" },
    { name: "Lixa para madeira", base: 3.99, disc: 15, axes: "c6" },
    { name: "Cola instantânea", base: 7.99, disc: 15, axes: "c6" },
    { name: "Pincel de pintura", base: 4.99, disc: 15, axes: "c6" },
    { name: "Rolo de pintura", base: 8.99, disc: 15, axes: "c6" },
  ],
  "Jardim & Piscina": [
    { name: "Mudas de ervas", base: 3.99, disc: 10, axes: "c12" },
    { name: "Adubo orgânico", base: 7.99, disc: 15, axes: "kg" },
    { name: "Vaso de barro", base: 8.99, disc: 15, axes: "c6" },
    { name: "Bomba de piscina inflável", base: 9.99, disc: 15, axes: "c6" },
    { name: "Rede de proteção", base: 9.99, disc: 15, axes: "c6" },
  ],
  "Saúde & Bem-estar": [
    { name: "Álcool em gel", base: 6.99, disc: 15, axes: "ml" },
    { name: "Máscara descartável", base: 5.99, disc: 15, axes: "c6" },
    { name: "Atadura", base: 7.99, disc: 15, axes: "c6" },
    { name: "Bastão de algodão", base: 5.99, disc: 15, axes: "c6" },
  ],
  "Games": [
    { name: "Capa de silicone controle", base: 6.99, disc: 20, axes: "c6" },
    { name: "Adesivos de console", base: 4.99, disc: 20, axes: "c12" },
    { name: "Suporte de cartucho", base: 7.99, disc: 20, axes: "c6" },
  ],
  "Vestuário": [
    { name: "Meia soquete", base: 5.99, disc: 20, axes: "c12" },
    { name: "Meia cano alto", base: 7.99, disc: 20, axes: "c12" },
    { name: "Luvas de lã", base: 9.99, disc: 20, axes: "c6" },
    { name: "Cinto elástico", base: 9.99, disc: 20, axes: "c6" },
  ],
  "Relógios & Acessórios": [
    { name: "Pulseira de silicone", base: 3.99, disc: 20, axes: "c12" },
    { name: "Anel ajustável", base: 4.99, disc: 20, axes: "c12" },
    { name: "Colar de corrente", base: 6.99, disc: 20, axes: "c6" },
    { name: "Brinco de argola", base: 5.99, disc: 20, axes: "c6" },
    { name: "Chaveiro de pelúcia", base: 7.99, disc: 20, axes: "c12" },
  ],
  "Automotivo": [
    { name: "Aromatizador de carro", base: 4.99, disc: 15, axes: "c6" },
    { name: "Lâmpada automotiva", base: 8.99, disc: 15, axes: "c6" },
    { name: "Pano de microfibra auto", base: 6.99, disc: 15, axes: "c6" },
  ],
  "Celulares": [
    { name: "Suporte de acrílico", base: 6.99, disc: 20, axes: "c6" },
    { name: "Cabo adaptador", base: 8.99, disc: 15, axes: "c6" },
    { name: "Pop socket", base: 7.99, disc: 20, axes: "c12" },
  ],
};

// ─────────────────────────────────────────────────────────────
//  MASS3 — lote extra de itens premium (R$499+) com variações
// ─────────────────────────────────────────────────────────────
const MASS3: Record<string, MassT[]> = {
  "Celulares": [
    { name: "Smartphone premium", base: 4999, disc: 10, axes: "gb4" },
    { name: "Smartphone dobrável", base: 7499, disc: 10, axes: "gb4" },
    { name: "Smartwatch premium", base: 599, disc: 20, axes: "c6" },
  ],
  "Informática": [
    { name: "Notebook premium", base: 6999, disc: 10, axes: "gb4" },
    { name: "Notebook ultrafino", base: 5499, disc: 12, axes: "gb4" },
    { name: "Workstation", base: 8999, disc: 10, axes: "gb4" },
    { name: "Monitor gamer 240Hz", base: 1299, disc: 18, axes: "n" },
    { name: "Placa de vídeo RTX top", base: 4499, disc: 10, axes: "gb4" },
  ],
  "TV & Vídeo": [
    { name: "Smart TV 75 polegadas", base: 5499, disc: 12, axes: "n" },
    { name: "Smart TV 85 polegadas", base: 8499, disc: 10, axes: "n" },
    { name: "Projetor laser 4K", base: 2999, disc: 15, axes: "n" },
  ],
  "Eletrodomésticos": [
    { name: "Geladeira side by side", base: 4999, disc: 10, axes: "c6" },
    { name: "Geladeira francesa", base: 5999, disc: 10, axes: "c6" },
    { name: "Máquina de lavar inverter", base: 3299, disc: 12, axes: "c6" },
    { name: "Lava e seca 16kg", base: 4299, disc: 10, axes: "c6" },
    { name: "Cooktop de indução", base: 899, disc: 18, axes: "c6" },
    { name: "Forno elétrico", base: 799, disc: 20, axes: "c6" },
    { name: "Adega de vinhos", base: 999, disc: 18, axes: "c6" },
  ],
  "Casa & Cozinha": [
    { name: "Robot de cozinha", base: 899, disc: 20, axes: "c6" },
    { name: "Cafeteira expresso", base: 699, disc: 22, axes: "c6" },
    { name: "Grill elétrico", base: 499, disc: 22, axes: "c6" },
    { name: "Jogo de panelas inox", base: 599, disc: 20, axes: "n" },
    { name: "Faqueiro 40 peças", base: 499, disc: 25, axes: "n" },
  ],
  "Móveis & Decoração": [
    { name: "Sofá de canto", base: 2499, disc: 18, axes: "c6" },
    { name: "Cama king", base: 1799, disc: 18, axes: "c6" },
    { name: "Guarda-roupa 8 portas", base: 2199, disc: 18, axes: "c6" },
    { name: "Painel de TV", base: 1299, disc: 20, axes: "c6" },
    { name: "Rack para TV", base: 799, disc: 22, axes: "c6" },
    { name: "Poltrona reclinável", base: 1499, disc: 20, axes: "c6" },
    { name: "Cristaleira", base: 1599, disc: 18, axes: "c6" },
    { name: "Mesa de centro", base: 599, disc: 22, axes: "c6" },
  ],
  "Vestuário": [
    { name: "Jaqueta de couro", base: 299, disc: 25, axes: "sz+c6" },
    { name: "Terno completo", base: 599, disc: 20, axes: "sz+c6" },
    { name: "Casaco de lã", base: 399, disc: 22, axes: "sz+c6" },
    { name: "Blazer", base: 349, disc: 25, axes: "sz+c6" },
  ],
  "Calçados": [
    { name: "Tênis premium", base: 499, disc: 25, axes: "shoe+c6" },
    { name: "Tênis de performance", base: 699, disc: 22, axes: "shoe+c6" },
    { name: "Bota de couro", base: 599, disc: 20, axes: "shoe+c6" },
  ],
  "Esportes": [
    { name: "Bicicleta elétrica", base: 3499, disc: 12, axes: "c6" },
    { name: "Esteira profissional", base: 2999, disc: 15, axes: "c6" },
    { name: "Elíptico", base: 1999, disc: 18, axes: "c6" },
    { name: "Barra de musculação", base: 599, disc: 20, axes: "c6" },
  ],
  "Saúde & Bem-estar": [
    { name: "Cadeira de massagem", base: 1299, disc: 25, axes: "c6" },
    { name: "Máscara de CPAP", base: 799, disc: 15, axes: "c6" },
    { name: "Aparelho de pressão premium", base: 499, disc: 15, axes: "c6" },
  ],
  "Games": [
    { name: "Console portátil", base: 2599, disc: 12, axes: "gb4" },
    { name: "Console premium", base: 5999, disc: 10, axes: "gb4" },
  ],
  "Áudio": [
    { name: "Fone premium", base: 999, disc: 25, axes: "c6" },
    { name: "Caixa de som premium", base: 799, disc: 22, axes: "c6" },
    { name: "Home theater", base: 1299, disc: 20, axes: "c6" },
  ],
  "Pet": [
    { name: "Casa para cães", base: 499, disc: 25, axes: "c6" },
    { name: "Gaiola para pássaros", base: 599, disc: 20, axes: "c6" },
    { name: "Aquário 60L", base: 799, disc: 18, axes: "c6" },
  ],
  "Automotivo": [
    { name: "Pneu premium", base: 599, disc: 15, axes: "n" },
    { name: "Bateria premium", base: 699, disc: 15, axes: "n" },
    { name: "Macaco hidráulico", base: 499, disc: 20, axes: "c6" },
  ],
  "Brinquedos": [
    { name: "Triciclo", base: 499, disc: 25, axes: "c6" },
    { name: "Carrinho elétrico", base: 899, disc: 20, axes: "c6" },
    { name: "Playground infantil", base: 1299, disc: 20, axes: "c6" },
  ],
  "Bebês": [
    { name: "Carrinho premium", base: 1299, disc: 18, axes: "c6" },
    { name: "Cadeira de carro premium", base: 1499, disc: 18, axes: "c6" },
    { name: "Monitor de bebê", base: 599, disc: 20, axes: "c6" },
  ],
  "Malas & Viagem": [
    { name: "Mala premium", base: 599, disc: 22, axes: "c6" },
    { name: "Mochila executiva", base: 499, disc: 25, axes: "c6" },
  ],
  "Relógios & Acessórios": [
    { name: "Relógio premium automático", base: 999, disc: 20, axes: "c6" },
    { name: "Bolsa de couro", base: 699, disc: 22, axes: "c6" },
    { name: "Óculos de sol premium", base: 499, disc: 25, axes: "c6" },
  ],
};

// ─────────────────────────────────────────────────────────────
//  MASS4 — lote extra de itens ultra-baratos (≤ R$3,5)
// ─────────────────────────────────────────────────────────────
const MASS4: Record<string, MassT[]> = {
  "Livros & Papelaria": [
    { name: "Caneta roller", base: 1.99, disc: 10, axes: "c12" },
    { name: "Lápis de escrever", base: 1.99, disc: 10, axes: "c12" },
    { name: "Borracha colorida", base: 2.49, disc: 20, axes: "c12" },
    { name: "Clips coloridos", base: 3.49, disc: 15, axes: "c12" },
    { name: "Etiquetas adesivas", base: 3.49, disc: 15, axes: "c12" },
    { name: "Cartão postal", base: 2.99, disc: 15, axes: "c12" },
    { name: "Papel de presente", base: 3.99, disc: 15, axes: "c12" },
    { name: "Caneta esferográfica fina", base: 1.99, disc: 10, axes: "c12" },
    { name: "Lápis de cor dupla", base: 3.49, disc: 15, axes: "c12" },
  ],
  "Mercado & Bebidas": [
    { name: "Chiclete em caixa", base: 2.99, disc: 10, axes: "c12" },
    { name: "Pirulito sortido", base: 2.49, disc: 10, axes: "c12" },
    { name: "Bala dura", base: 2.99, disc: 10, axes: "c12" },
    { name: "Bala de iogurte", base: 2.49, disc: 10, axes: "c12" },
    { name: "Chocolate em barra mini", base: 3.49, disc: 15, axes: "c12" },
    { name: "Bolacha cream cracker", base: 3.49, disc: 10, axes: "c6" },
  ],
  "Beleza": [
    { name: "Esmalte pequeno", base: 1.99, disc: 15, axes: "c12" },
    { name: "Batom hidratante", base: 2.99, disc: 20, axes: "c12" },
    { name: "Sombra individual", base: 3.49, disc: 20, axes: "c12" },
    { name: "Brilho labial", base: 3.49, disc: 20, axes: "c12" },
  ],
  "Brinquedos": [
    { name: "Bexiga metalizada", base: 3.49, disc: 15, axes: "c12" },
    { name: "Bolinha de gude grande", base: 3.49, disc: 15, axes: "c12" },
    { name: "Apito colorido", base: 2.49, disc: 15, axes: "c12" },
    { name: "Mini carrinho", base: 3.49, disc: 15, axes: "c12" },
  ],
  "Casa & Cozinha": [
    { name: "Copo americano", base: 3.49, disc: 15, axes: "c12" },
    { name: "Esponja dupla face", base: 3.99, disc: 15, axes: "c6" },
    { name: "Saco plástico de cozinha", base: 3.49, disc: 15, axes: "c6" },
  ],
  "Jardim & Piscina": [
    { name: "Sementes de flores", base: 3.49, disc: 10, axes: "c12" },
    { name: "Regador de mão", base: 3.49, disc: 15, axes: "c6" },
  ],
  "Saúde & Bem-estar": [
    { name: "Compressa de gaze", base: 3.99, disc: 15, axes: "c6" },
    { name: "Hastes de algodão", base: 3.49, disc: 15, axes: "c6" },
  ],
  "Relógios & Acessórios": [
    { name: "Pulseira de couro", base: 3.99, disc: 20, axes: "c12" },
    { name: "Gargantilha", base: 3.49, disc: 20, axes: "c12" },
  ],
  "Games": [
    { name: "Adesivo de joystick", base: 3.49, disc: 20, axes: "c12" },
  ],
  "Vestuário": [
    { name: "Meia infantil", base: 3.49, disc: 20, axes: "c12" },
    { name: "Cordão de algodão", base: 3.49, disc: 20, axes: "c12" },
  ],
  "Ferramentas": [
    { name: "Lixa de parede", base: 3.49, disc: 15, axes: "c6" },
    { name: "Espátula de pintura", base: 3.49, disc: 15, axes: "c6" },
  ],
};

// ─────────────────────────────────────────────────────────────
//  MASS5 — lote extra premium (R$499 a R$9.999)
// ─────────────────────────────────────────────────────────────
const MASS5: Record<string, MassT[]> = {
  "Celulares": [
    { name: "Smartphone Pro Max", base: 9999, disc: 10, axes: "gb4" },
    { name: "Smartphone Ultra", base: 7999, disc: 10, axes: "gb4" },
    { name: "Smartphone premium plus", base: 5999, disc: 12, axes: "gb4" },
  ],
  "Informática": [
    { name: "Notebook gamer top", base: 8999, disc: 10, axes: "gb4" },
    { name: "Desktop all-in-one", base: 9999, disc: 10, axes: "gb4" },
    { name: "Monitor 32 4K", base: 1999, disc: 15, axes: "n" },
    { name: "Mini PC", base: 2499, disc: 15, axes: "gb4" },
    { name: "Servidor doméstico", base: 3999, disc: 12, axes: "gb4" },
  ],
  "TV & Vídeo": [
    { name: "Smart TV 98 polegadas", base: 9999, disc: 10, axes: "n" },
    { name: "Smart TV 70 polegadas", base: 4499, disc: 12, axes: "n" },
  ],
  "Eletrodomésticos": [
    { name: "Lavadora 17kg", base: 3499, disc: 10, axes: "c6" },
    { name: "Secadora de roupas", base: 2999, disc: 12, axes: "c6" },
    { name: "Lava-louças", base: 3999, disc: 10, axes: "c6" },
  ],
  "Casa & Cozinha": [
    { name: "Cafeteira premium", base: 999, disc: 20, axes: "c6" },
    { name: "Fogão 6 bocas", base: 1499, disc: 15, axes: "c6" },
    { name: "Jogo de panelas premium", base: 799, disc: 20, axes: "c6" },
  ],
  "Móveis & Decoração": [
    { name: "Sofá modular", base: 2999, disc: 18, axes: "c6" },
    { name: "Cama queen premium", base: 1999, disc: 18, axes: "c6" },
    { name: "Roupeiro espelhado", base: 2499, disc: 15, axes: "c6" },
    { name: "Mesa de jantar 8 lugares", base: 1999, disc: 18, axes: "c6" },
    { name: "Estante de aço", base: 999, disc: 20, axes: "c6" },
  ],
  "Calçados": [
    { name: "Tênis importado premium", base: 999, disc: 20, axes: "shoe+c6" },
    { name: "Tênis de luxo", base: 1499, disc: 15, axes: "shoe+c6" },
  ],
  "Esportes": [
    { name: "Bicicleta road", base: 2999, disc: 12, axes: "c6" },
    { name: "Máquina de remo", base: 999, disc: 20, axes: "c6" },
    { name: "Hack de musculação", base: 1999, disc: 18, axes: "c6" },
    { name: "Bicicleta mountain bike", base: 2499, disc: 12, axes: "c6" },
  ],
  "Áudio": [
    { name: "Soundbar premium", base: 1999, disc: 18, axes: "c6" },
    { name: "Fone de estúdio", base: 1299, disc: 20, axes: "c6" },
    { name: "Kit DJ", base: 2999, disc: 15, axes: "c6" },
  ],
  "Pet": [
    { name: "Aquário 200L", base: 1499, disc: 15, axes: "c6" },
    { name: "Casa de luxo para cães", base: 899, disc: 20, axes: "c6" },
  ],
  "Games": [
    { name: "Console edição colecionador", base: 4499, disc: 10, axes: "n" },
    { name: "Volante simulador", base: 1999, disc: 15, axes: "c6" },
  ],
  "Relógios & Acessórios": [
    { name: "Relógio de luxo", base: 4999, disc: 15, axes: "c6" },
    { name: "Relógio premium cronógrafo", base: 1999, disc: 18, axes: "c6" },
  ],
  "Malas & Viagem": [
    { name: "Mala de luxo", base: 1299, disc: 18, axes: "c6" },
    { name: "Conjunto de malas", base: 1999, disc: 18, axes: "c6" },
  ],
  "Beleza": [
    { name: "Laser de depilação", base: 799, disc: 25, axes: "c6" },
    { name: "Secador premium", base: 599, disc: 20, axes: "c6" },
  ],
  "Saúde & Bem-estar": [
    { name: "Esteira top", base: 3999, disc: 12, axes: "c6" },
    { name: "Cadeira de massagem premium", base: 2999, disc: 20, axes: "c6" },
  ],
  "Ótica": [
    { name: "Óculos de luxo", base: 999, disc: 20, axes: "c6" },
    { name: "Óculos premium de grau", base: 699, disc: 20, axes: "c6" },
  ],
};

// ─────────────────────────────────────────────────────────────
//  MASS6 — último lote de ultra-baratos (≤ R$4)
// ─────────────────────────────────────────────────────────────
const MASS6: Record<string, MassT[]> = {
  "Livros & Papelaria": [
    { name: "Caneta azul retrátil", base: 1.99, disc: 10, axes: "c12" },
    { name: "Lápis grafite", base: 1.99, disc: 10, axes: "c12" },
    { name: "Borracha branca", base: 2.49, disc: 20, axes: "c12" },
    { name: "Apontador duplo", base: 2.49, disc: 20, axes: "c12" },
    { name: "Régua transparente", base: 2.99, disc: 15, axes: "c12" },
    { name: "Tesoura sem ponta", base: 3.99, disc: 15, axes: "c12" },
    { name: "Fita dupla face", base: 3.99, disc: 15, axes: "c6" },
    { name: "Papel colorido A4", base: 3.99, disc: 15, axes: "c12" },
  ],
  "Mercado & Bebidas": [
    { name: "Bala de caramelo", base: 1.99, disc: 10, axes: "c12" },
    { name: "Chiclete de bola", base: 2.49, disc: 10, axes: "c12" },
    { name: "Suco em pó sabor", base: 2.99, disc: 10, axes: "c12" },
    { name: "Biscoito recheado", base: 3.49, disc: 10, axes: "c12" },
    { name: "Café em pó 250g", base: 3.99, disc: 10, axes: "c6" },
  ],
  "Beleza": [
    { name: "Lápis de olho", base: 3.49, disc: 20, axes: "c12" },
    { name: "Esmalte base", base: 2.99, disc: 15, axes: "c12" },
    { name: "Máscara de cílios mini", base: 3.99, disc: 20, axes: "c6" },
    { name: "Pó compacto", base: 3.99, disc: 20, axes: "c12" },
  ],
  "Brinquedos": [
    { name: "Boneco de plástico", base: 3.49, disc: 15, axes: "c12" },
    { name: "Carrinho de brinquedo", base: 3.99, disc: 15, axes: "c12" },
    { name: "Bola de sopro", base: 2.99, disc: 15, axes: "c12" },
  ],
  "Casa & Cozinha": [
    { name: "Pires de vidro", base: 3.49, disc: 15, axes: "c12" },
    { name: "Porta-guardanapo", base: 3.99, disc: 15, axes: "c6" },
    { name: "Escova de limpeza", base: 3.99, disc: 15, axes: "c6" },
  ],
  "Pet": [
    { name: "Bolinha de borracha pet", base: 2.99, disc: 15, axes: "c12" },
    { name: "Petisco de frango", base: 3.99, disc: 15, axes: "c6" },
  ],
  "Jardim & Piscina": [
    { name: "Sementes de tempero", base: 2.99, disc: 10, axes: "c12" },
    { name: "Vaso de cerâmica mini", base: 3.99, disc: 15, axes: "c12" },
  ],
  "Saúde & Bem-estar": [
    { name: "Esparadrapo", base: 3.99, disc: 15, axes: "c6" },
    { name: "Soro fisiológico", base: 3.99, disc: 10, axes: "c6" },
  ],
  "Relógios & Acessórios": [
    { name: "Anel simples", base: 3.49, disc: 20, axes: "c12" },
    { name: "Tornozeleira", base: 3.99, disc: 20, axes: "c12" },
  ],
  "Vestuário": [
    { name: "Meia colorida", base: 3.49, disc: 20, axes: "c12" },
    { name: "Lenço de bolso", base: 3.99, disc: 20, axes: "c12" },
  ],
  "Automotivo": [
    { name: "Limpador de painel", base: 3.99, disc: 15, axes: "c6" },
    { name: "Capas de retrovisor", base: 3.99, disc: 15, axes: "c6" },
  ],
};

// ─────────────────────────────────────────────────────────────
//  MASS7 — VIAGEM (serviços com ticket alto + comissão de afiliado)
//  Hotéis, pacotes, passagens, aluguel de carro, seguros, passeios.
// ─────────────────────────────────────────────────────────────
const MASS7: Record<string, MassT[]> = {
  "Viagem": [
    // Hotéis (Booking/Decolar) — diárias
    { name: "Hotel All Inclusive", base: 499, disc: 20, axes: "n" },
    { name: "Pousada com café da manhã", base: 249, disc: 20, axes: "n" },
    { name: "Resort praia", base: 899, disc: 18, axes: "n" },
    { name: "Hotel urbano", base: 299, disc: 20, axes: "n" },
    { name: "Chalé serra", base: 349, disc: 18, axes: "n" },
    // Pacotes de viagem (Decolar/Azul)
    { name: "Pacote Buenos Aires", base: 2499, disc: 15, axes: "n" },
    { name: "Pacote Nordeste", base: 1799, disc: 18, axes: "n" },
    { name: "Pacote Disney", base: 8999, disc: 10, axes: "n" },
    { name: "Pacote Gramado", base: 1499, disc: 18, axes: "n" },
    { name: "Pacote Europa", base: 7999, disc: 10, axes: "n" },
    // Passagens aéreas (Azul/Gol/Decolar)
    { name: "Passagem nacional ida e volta", base: 899, disc: 15, axes: "n" },
    { name: "Passagem internacional", base: 3999, disc: 12, axes: "n" },
    // Aluguel de carro (Localiza)
    { name: "Aluguel de carro econômico", base: 349, disc: 15, axes: "n" },
    { name: "Aluguel de carro SUV", base: 699, disc: 15, axes: "n" },
    // Seguro viagem (Seguros Promo — 30%!)
    { name: "Seguro viagem nacional", base: 149, disc: 20, axes: "n" },
    { name: "Seguro viagem internacional", base: 299, disc: 20, axes: "n" },
    // Passeios (GetYourGuide)
    { name: "Tour cidade histórica", base: 199, disc: 15, axes: "n" },
    { name: "Ingresso parque temático", base: 499, disc: 15, axes: "n" },
    { name: "Passeio de barco", base: 249, disc: 15, axes: "n" },
  ],
};
