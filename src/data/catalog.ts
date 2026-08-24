// Catálogo gigante do radar: gera centenas de produtos (determinístico)
// a partir de templates por categoria × variantes × lojas com afiliados.
import type { Deal } from "./types";
import { categories, categoryStyle } from "./categories";
import { STORES, storeByName, type Store } from "./stores";
import { expandMass } from "./mass";

type Variant = { label: string; mult: number };
type Template = {
  name: string;
  base: number; // preço original base (R$)
  disc: number; // % de desconto
  variants: Variant[];
  coupon?: string;
};

// Templates de produto por categoria (8 por categoria ≈ 400 produtos no total)
const TPL: Record<string, Template[]> = {
  "Celulares": [
    { name: "Samsung Galaxy A15", base: 1299, disc: 22, variants: [{ label: "128GB", mult: 1 }] },
    { name: "iPhone 15", base: 4999, disc: 12, variants: [{ label: "128GB", mult: 1 }, { label: "256GB", mult: 1.18 }] },
    { name: "Xiaomi Redmi Note 13", base: 1499, disc: 25, variants: [{ label: "128GB", mult: 1 }, { label: "256GB", mult: 1.12 }] },
    { name: "Motorola Moto G84", base: 1599, disc: 20, variants: [{ label: "128GB", mult: 1 }, { label: "256GB", mult: 1.1 }] },
    { name: "Samsung Galaxy S24 FE", base: 3299, disc: 18, variants: [{ label: "128GB", mult: 1 }, { label: "256GB", mult: 1.1 }] },
    { name: "Xiaomi Poco X6", base: 1899, disc: 23, variants: [{ label: "256GB", mult: 1 }] },
    { name: "Realme C53", base: 1099, disc: 28, variants: [{ label: "128GB", mult: 1 }] },
    { name: "iPhone 13", base: 3799, disc: 26, variants: [{ label: "128GB", mult: 1 }] },
  ],
  "Informática": [
    { name: "Notebook Dell Inspiron i5", base: 3299, disc: 15, variants: [{ label: "8GB/256GB", mult: 1 }, { label: "16GB/512GB", mult: 1.2 }] },
    { name: "Notebook Lenovo IdeaPad", base: 2799, disc: 18, variants: [{ label: "8GB", mult: 1 }, { label: "16GB", mult: 1.15 }] },
    { name: "Notebook Acer Aspire", base: 2499, disc: 20, variants: [{ label: "8GB/256GB", mult: 1 }] },
    { name: "Monitor LG Full HD", base: 899, disc: 25, variants: [{ label: "24\"", mult: 1 }, { label: "27\"", mult: 1.3 }] },
    { name: "SSD 1TB", base: 499, disc: 30, variants: [{ label: "480GB", mult: 0.6 }, { label: "1TB", mult: 1 }] },
    { name: "Teclado mecânico", base: 299, disc: 35, variants: [{ label: "ABNT2", mult: 1 }] },
    { name: "Mouse gamer", base: 199, disc: 40, variants: [{ label: "com fio", mult: 1 }, { label: "sem fio", mult: 1.15 }] },
    { name: "Webcam Full HD", base: 149, disc: 25, variants: [{ label: "1080p", mult: 1 }] },
  ],
  "Áudio": [
    { name: "Fone Bluetooth JBL", base: 299, disc: 37, variants: [{ label: "Tune 510", mult: 1 }, { label: "Tune 770", mult: 1.3 }] },
    { name: "Fone sem fio", base: 129, disc: 40, variants: [{ label: "preto", mult: 1 }, { label: "branco", mult: 1 }] },
    { name: "Caixa de som Bluetooth", base: 249, disc: 30, variants: [{ label: "JBL", mult: 1 }, { label: "Anker", mult: 0.9 }] },
    { name: "Soundbar", base: 599, disc: 22, variants: [{ label: "2.0", mult: 1 }, { label: "2.1", mult: 1.4 }] },
    { name: "Headset gamer", base: 349, disc: 28, variants: [{ label: "com mic", mult: 1 }] },
    { name: "Microfone USB", base: 199, disc: 15, variants: [{ label: "studio", mult: 1 }] },
  ],
  "Games": [
    { name: "PlayStation 5 Slim", base: 4499, disc: 13, variants: [{ label: "digital", mult: 1 }, { label: "disco", mult: 1.08 }] },
    { name: "Xbox Series S", base: 2299, disc: 10, variants: [{ label: "512GB", mult: 1 }] },
    { name: "Nintendo Switch", base: 1999, disc: 8, variants: [{ label: "OLED", mult: 1 }] },
    { name: "Controle sem fio", base: 349, disc: 45, variants: [{ label: "PS5", mult: 1 }, { label: "Xbox", mult: 1 }] },
    { name: "Jogo físico PS5", base: 299, disc: 20, variants: [{ label: "God of War", mult: 1 }, { label: "Spider-Man", mult: 1 }] },
    { name: "Cadeira gamer", base: 899, disc: 30, variants: [{ label: "reclinável", mult: 1 }] },
  ],
  "TV & Vídeo": [
    { name: "Smart TV 43\" 4K", base: 1899, disc: 20, variants: [{ label: "Samsung", mult: 1 }, { label: "LG", mult: 0.95 }] },
    { name: "Smart TV 55\" 4K", base: 2899, disc: 17, variants: [{ label: "Samsung", mult: 1 }, { label: "TCL", mult: 0.85 }] },
    { name: "Smart TV 65\" 4K", base: 3999, disc: 15, variants: [{ label: "Samsung", mult: 1 }] },
    { name: "TV Box Android", base: 199, disc: 35, variants: [{ label: "4K", mult: 1 }] },
    { name: "Projetor Full HD", base: 899, disc: 25, variants: [{ label: "portátil", mult: 1 }] },
  ],
  "Eletrodomésticos": [
    { name: "Geladeira Frost Free 375L", base: 2899, disc: 18, variants: [{ label: "inox", mult: 1.1 }, { label: "branca", mult: 1 }] },
    { name: "Fogão 4 bocas", base: 1299, disc: 22, variants: [{ label: "preto", mult: 1 }, { label: "inox", mult: 1.1 }] },
    { name: "Micro-ondas 30L", base: 599, disc: 25, variants: [{ label: "painel digital", mult: 1 }] },
    { name: "Máquina de lavar 12kg", base: 1999, disc: 20, variants: [{ label: "automática", mult: 1 }] },
    { name: "Lava e seca 11kg", base: 3299, disc: 17, variants: [{ label: "inverter", mult: 1 }] },
  ],
  "Casa & Cozinha": [
    { name: "Air Fryer 5L", base: 549, disc: 29, variants: [{ label: "painel", mult: 1 }, { label: "digital", mult: 1.1 }] },
    { name: "Liquidificador 650W", base: 189, disc: 24, variants: [{ label: "vidro", mult: 1 }] },
    { name: "Cafeteira Nespresso", base: 499, disc: 24, variants: [{ label: "Essenza", mult: 1 }] },
    { name: "Jogo de panelas", base: 499, disc: 30, variants: [{ label: "5 peças", mult: 1 }] },
    { name: "Aspirador vertical", base: 699, disc: 26, variants: [{ label: "2 em 1", mult: 1 }] },
    { name: "Grill elétrico", base: 299, disc: 33, variants: [{ label: "antiaderente", mult: 1 }] },
  ],
  "Móveis & Decoração": [
    { name: "Sofá retrátil 3 lugares", base: 1899, disc: 25, variants: [{ label: "cinza", mult: 1 }, { label: "bege", mult: 1 }] },
    { name: "Guarda-roupa 6 portas", base: 1599, disc: 28, variants: [{ label: "MDF", mult: 1 }] },
    { name: "Luminária LED", base: 149, disc: 34, variants: [{ label: "mesa", mult: 1 }, { label: "teto", mult: 1.2 }] },
    { name: "Tapete 2x3", base: 249, disc: 40, variants: [{ label: "sala", mult: 1 }, { label: "quarto", mult: 0.9 }] },
    { name: "Estante 5 prateleiras", base: 699, disc: 22, variants: [{ label: "preto", mult: 1 }] },
  ],
  "Vestuário": [
    { name: "Camiseta básica", base: 49.9, disc: 25, variants: [{ label: "P", mult: 1 }, { label: "M", mult: 1 }, { label: "G", mult: 1 }, { label: "GG", mult: 1 }] },
    { name: "Jaqueta jeans", base: 199, disc: 35, variants: [{ label: "azul", mult: 1 }, { label: "preto", mult: 1 }] },
    { name: "Vestido floral", base: 129.9, disc: 18, variants: [{ label: "M", mult: 1 }, { label: "G", mult: 1 }] },
    { name: "Calça jeans", base: 149.9, disc: 30, variants: [{ label: "38", mult: 1 }, { label: "40", mult: 1 }, { label: "42", mult: 1 }] },
    { name: "Blusa de moletom", base: 119.9, disc: 40, variants: [{ label: "cinza", mult: 1 }, { label: "preto", mult: 1 }] },
    { name: "Pijama de flanela", base: 89.9, disc: 45, variants: [{ label: "M", mult: 1 }, { label: "G", mult: 1 }] },
  ],
  "Calçados": [
    { name: "Tênis Nike Revolution", base: 399, disc: 35, variants: [{ label: "38 ao 44", mult: 1 }] },
    { name: "Tênis Adidas Runfalcon", base: 329, disc: 30, variants: [{ label: "38 ao 44", mult: 1 }] },
    { name: "Tênis casual feminino", base: 179, disc: 50, variants: [{ label: "36 ao 40", mult: 1 }] },
    { name: "Sandália rasteira", base: 89, disc: 40, variants: [{ label: "36 ao 40", mult: 1 }] },
    { name: "Bota cano curto", base: 249, disc: 25, variants: [{ label: "36 ao 42", mult: 1 }] },
  ],
  "Beleza": [
    { name: "Kit sérum Vitamina C", base: 219, disc: 32, variants: [{ label: "kit completo", mult: 1 }] },
    { name: "Perfume importado 100ml", base: 320, disc: 25, variants: [{ label: "feminino", mult: 1 }, { label: "masculino", mult: 1 }] },
    { name: "Máscara de cílios", base: 59.9, disc: 35, variants: [{ label: "preta", mult: 1 }] },
    { name: "Kit maquiagem", base: 159, disc: 25, variants: [{ label: "completo", mult: 1 }] },
    { name: "Secador de cabelo", base: 199, disc: 20, variants: [{ label: "iônico", mult: 1 }] },
    { name: "Barbeador elétrico", base: 149, disc: 30, variants: [{ label: "recarregável", mult: 1 }] },
  ],
  "Saúde & Bem-estar": [
    { name: "Balança digital", base: 89, disc: 20, variants: [{ label: "vidro", mult: 1 }] },
    { name: "Massageador de pescoço", base: 199, disc: 45, variants: [{ label: "U-shaped", mult: 1 }] },
    { name: "Medidor de pressão", base: 129, disc: 25, variants: [{ label: "digital", mult: 1 }] },
    { name: "Termômetro infravermelho", base: 99, disc: 30, variants: [{ label: "testa", mult: 1 }] },
    { name: "Colchonete 10mm", base: 79, disc: 35, variants: [{ label: "yoga", mult: 1 }] },
  ],
  "Esportes": [
    { name: "Tapete yoga", base: 99, disc: 30, variants: [{ label: "6mm", mult: 1 }, { label: "8mm", mult: 1.2 }] },
    { name: "Kit halteres", base: 129, disc: 31, variants: [{ label: "2x5kg", mult: 1 }] },
    { name: "Bola de futebol", base: 89, disc: 25, variants: [{ label: "campo", mult: 1 }, { label: "society", mult: 1 }] },
    { name: "Bicicleta aro 29", base: 1599, disc: 20, variants: [{ label: "21 marchas", mult: 1 }] },
    { name: "Caneleira 5kg", base: 79, disc: 40, variants: [{ label: "par", mult: 1 }] },
  ],
  "Pet": [
    { name: "Ração Royal Canin 10kg", base: 320, disc: 17, variants: [{ label: "adulto", mult: 1 }, { label: "filhote", mult: 1 }] },
    { name: "Ração Golden 15kg", base: 189, disc: 22, variants: [{ label: "frango", mult: 1 }] },
    { name: "Arranhador para gatos", base: 129, disc: 30, variants: [{ label: "com brinquedo", mult: 1 }] },
    { name: "Cama pet", base: 99, disc: 35, variants: [{ label: "M", mult: 1 }, { label: "G", mult: 1.2 }] },
    { name: "Brinquedo interativo", base: 59, disc: 40, variants: [{ label: "dispenser", mult: 1 }] },
  ],
  "Brinquedos": [
    { name: "Pelúcia urso 40cm", base: 89, disc: 34, variants: [{ label: "marrom", mult: 1 }, { label: "branco", mult: 1 }] },
    { name: "Boneca", base: 149, disc: 25, variants: [{ label: "interativa", mult: 1 }] },
    { name: "Carrinho controle remoto", base: 129, disc: 30, variants: [{ label: "elétrico", mult: 1 }] },
    { name: "Quebra-cabeça 1000 peças", base: 69, disc: 45, variants: [{ label: "arte", mult: 1 }] },
    { name: "Blocos de montar", base: 119, disc: 28, variants: [{ label: "500 peças", mult: 1 }] },
  ],
  "Bebês": [
    { name: "Fralda descartável", base: 99, disc: 20, variants: [{ label: "G", mult: 1 }, { label: "XG", mult: 1 }] },
    { name: "Cadeira de alimentação", base: 499, disc: 25, variants: [{ label: "dobrável", mult: 1 }] },
    { name: "Carrinho de bebê", base: 899, disc: 30, variants: [{ label: "leve", mult: 1 }] },
    { name: "Berço portátil", base: 599, disc: 35, variants: [{ label: "dobrável", mult: 1 }] },
  ],
  "Ferramentas": [
    { name: "Furadeira de impacto", base: 249, disc: 30, variants: [{ label: "750W", mult: 1 }] },
    { name: "Parafusadeira", base: 199, disc: 35, variants: [{ label: "18V", mult: 1 }] },
    { name: "Kit de chaves", base: 129, disc: 40, variants: [{ label: "24 peças", mult: 1 }] },
    { name: "Serra circular", base: 349, disc: 20, variants: [{ label: "1400W", mult: 1 }] },
  ],
  "Automotivo": [
    { name: "Câmera de ré", base: 149, disc: 25, variants: [{ label: "HD", mult: 1 }] },
    { name: "Carregador veicular", base: 79, disc: 30, variants: [{ label: "dupla USB", mult: 1 }] },
    { name: "Capa de banco", base: 129, disc: 35, variants: [{ label: "par", mult: 1 }] },
    { name: "Lavadora de alta pressão", base: 399, disc: 22, variants: [{ label: "1400W", mult: 1 }] },
  ],
  "Livros & Papelaria": [
    { name: "Kindle 11ª geração", base: 449, disc: 20, variants: [{ label: "16GB", mult: 1 }] },
    { name: "Kit canetas coloridas", base: 49.9, disc: 30, variants: [{ label: "48 cores", mult: 1 }] },
    { name: "Mochila escolar", base: 129, disc: 25, variants: [{ label: "20L", mult: 1 }] },
    { name: "Planner 2026", base: 39.9, disc: 40, variants: [{ label: "semanal", mult: 1 }] },
  ],
  "Mercado & Bebidas": [
    { name: "Café torrado 1kg", base: 39.9, disc: 25, variants: [{ label: "torra média", mult: 1 }] },
    { name: "Azeite extravirgem 500ml", base: 34.9, disc: 20, variants: [{ label: "português", mult: 1 }] },
    { name: "Cesta básica", base: 199, disc: 15, variants: [{ label: "completa", mult: 1 }] },
    { name: "Kit temperos", base: 59.9, disc: 30, variants: [{ label: "12 potes", mult: 1 }] },
  ],
  "Jardim & Piscina": [
    { name: "Kit churrasqueira", base: 299, disc: 25, variants: [{ label: "portátil", mult: 1 }] },
    { name: "Mangueira 30m", base: 79, disc: 35, variants: [{ label: "reforçada", mult: 1 }] },
    { name: "Boia inflável", base: 69, disc: 40, variants: [{ label: "adulto", mult: 1 }] },
    { name: "Piscina 5.000L", base: 399, disc: 20, variants: [{ label: "redonda", mult: 1 }] },
  ],
  "Malas & Viagem": [
    { name: "Mala de viagem 20kg", base: 249, disc: 30, variants: [{ label: "bordo", mult: 1 }, { label: "cinza", mult: 1 }] },
    { name: "Mochila de viagem", base: 179, disc: 35, variants: [{ label: "40L", mult: 1 }] },
    { name: "Kit nécessaire", base: 89, disc: 45, variants: [{ label: "3 peças", mult: 1 }] },
  ],
  "Relógios & Acessórios": [
    { name: "Smartwatch", base: 299, disc: 40, variants: [{ label: "preto", mult: 1 }, { label: "rosa", mult: 1 }] },
    { name: "Relógio analógico", base: 199, disc: 30, variants: [{ label: "masculino", mult: 1 }, { label: "feminino", mult: 1 }] },
    { name: "Óculos de sol", base: 129, disc: 50, variants: [{ label: "polarizado", mult: 1 }] },
    { name: "Carteira masculina", base: 89, disc: 35, variants: [{ label: "couro", mult: 1 }] },
  ],
  "Ótica": [
    { name: "Óculos de grau", base: 249, disc: 25, variants: [{ label: "armação", mult: 1 }] },
    { name: "Lentes de contato mensal", base: 99, disc: 20, variants: [{ label: "grau -2", mult: 1 }, { label: "grau -3", mult: 1 }] },
  ],
};

// ── 2º lote de templates (dobra o catálogo para centenas) ──
const EXTRA_TPL: Record<string, Template[]> = {
  "Celulares": [
    { name: "Samsung Galaxy A55", base: 2299, disc: 17, variants: [{ label: "128GB", mult: 1 }, { label: "256GB", mult: 1.1 }] },
    { name: "iPhone 16", base: 5999, disc: 10, variants: [{ label: "128GB", mult: 1 }, { label: "256GB", mult: 1.15 }] },
    { name: "Xiaomi 14T", base: 2599, disc: 15, variants: [{ label: "256GB", mult: 1 }] },
    { name: "Samsung Galaxy M15", base: 1199, disc: 24, variants: [{ label: "128GB", mult: 1 }] },
    { name: "Smartphone Asus Zenfone", base: 2799, disc: 14, variants: [{ label: "256GB", mult: 1 }] },
  ],
  "Informática": [
    { name: "Notebook Gamer Acer Nitro", base: 4599, disc: 12, variants: [{ label: "RTX 2050", mult: 1 }, { label: "RTX 3050", mult: 1.2 }] },
    { name: "Impressora HP Multifuncional", base: 599, disc: 25, variants: [{ label: "jato de tinta", mult: 1 }] },
    { name: "Roteador Wi-Fi 6", base: 299, disc: 30, variants: [{ label: "AX3000", mult: 1 }] },
    { name: "Monitor Ultrawide 34\"", base: 1899, disc: 22, variants: [{ label: "curvo", mult: 1 }] },
    { name: "Combo teclado e mouse", base: 129, disc: 35, variants: [{ label: "sem fio", mult: 1 }] },
  ],
  "Áudio": [
    { name: "Echo Dot 5ª geração", base: 399, disc: 25, variants: [{ label: "Alexa", mult: 1 }] },
    { name: "Caixa de som JBL Boombox", base: 1299, disc: 20, variants: [{ label: "portátil", mult: 1 }] },
    { name: "Fone intra-auricular", base: 79, disc: 45, variants: [{ label: "com mic", mult: 1 }] },
    { name: "Amplificador de áudio", base: 349, disc: 18, variants: [{ label: "100W", mult: 1 }] },
  ],
  "Games": [
    { name: "Steam Deck", base: 3999, disc: 10, variants: [{ label: "256GB", mult: 1 }] },
    { name: "Mesa gamer", base: 499, disc: 35, variants: [{ label: "com apoio", mult: 1 }] },
    { name: "Suporte de TV 32-70\"", base: 149, disc: 40, variants: [{ label: "articulado", mult: 1 }] },
    { name: "Pistola de gel", base: 149, disc: 30, variants: [{ label: "elétrica", mult: 1 }] },
  ],
  "TV & Vídeo": [
    { name: "Smart TV 32\" HD", base: 1199, disc: 18, variants: [{ label: "Samsung", mult: 1 }] },
    { name: "Projetor 4K", base: 1299, disc: 28, variants: [{ label: "com Wi-Fi", mult: 1 }] },
    { name: "Antena digital interna", base: 89, disc: 30, variants: [{ label: "HD", mult: 1 }] },
  ],
  "Eletrodomésticos": [
    { name: "Air Fryer 8L", base: 799, disc: 24, variants: [{ label: "fritadeira elétrica", mult: 1 }] },
    { name: "Freezer vertical 138L", base: 1899, disc: 16, variants: [{ label: "frost free", mult: 1 }] },
    { name: "Purificador de água", base: 499, disc: 22, variants: [{ label: "bivolt", mult: 1 }] },
    { name: "Torradeira 2 fendas", base: 129, disc: 30, variants: [{ label: "prateada", mult: 1 }] },
  ],
  "Casa & Cozinha": [
    { name: "Jogo de facas", base: 199, disc: 40, variants: [{ label: "10 peças", mult: 1 }] },
    { name: "Processador de alimentos", base: 349, disc: 25, variants: [{ label: "600W", mult: 1 }] },
    { name: "Tábua de corte", base: 89, disc: 35, variants: [{ label: "vidro", mult: 1 }] },
    { name: "Jogo de copos 12 peças", base: 119, disc: 45, variants: [{ label: "cristal", mult: 1 }] },
  ],
  "Móveis & Decoração": [
    { name: "Cadeira de escritório", base: 549, disc: 30, variants: [{ label: "ergonômica", mult: 1 }] },
    { name: "Mesa de jantar 6 lugares", base: 1299, disc: 25, variants: [{ label: "madeira", mult: 1 }] },
    { name: "Cortina blackout", base: 149, disc: 40, variants: [{ label: "2 painéis", mult: 1 }] },
    { name: "Espelho de parede", base: 199, disc: 35, variants: [{ label: "60cm", mult: 1 }] },
  ],
  "Vestuário": [
    { name: "Camisa social", base: 119.9, disc: 30, variants: [{ label: "M", mult: 1 }, { label: "G", mult: 1 }] },
    { name: "Calça jogger", base: 99.9, disc: 40, variants: [{ label: "P", mult: 1 }, { label: "M", mult: 1 }, { label: "G", mult: 1 }] },
    { name: "Biquíni", base: 89.9, disc: 35, variants: [{ label: "estampado", mult: 1 }] },
    { name: "Casaco de tricô", base: 179.9, disc: 30, variants: [{ label: "M", mult: 1 }, { label: "G", mult: 1 }] },
  ],
  "Calçados": [
    { name: "Tênis Vans Old Skool", base: 399, disc: 30, variants: [{ label: "36 ao 42", mult: 1 }] },
    { name: "Chinelo slide", base: 79.9, disc: 50, variants: [{ label: "38 ao 44", mult: 1 }] },
    { name: "Sapato social", base: 249, disc: 25, variants: [{ label: "40 ao 44", mult: 1 }] },
  ],
  "Beleza": [
    { name: "Shampoo profissional 1L", base: 89, disc: 30, variants: [{ label: "hidratação", mult: 1 }] },
    { name: "Escova secadora", base: 329, disc: 25, variants: [{ label: "iônica", mult: 1 }] },
    { name: "Creme anti-idade", base: 199, disc: 35, variants: [{ label: "50g", mult: 1 }] },
    { name: "Kit unhas gel", base: 149, disc: 40, variants: [{ label: "12 cores", mult: 1 }] },
  ],
  "Saúde & Bem-estar": [
    { name: "Esteira elétrica", base: 1599, disc: 25, variants: [{ label: "dobrável", mult: 1 }] },
    { name: "Bicicleta ergométrica", base: 899, disc: 30, variants: [{ label: "magnetica", mult: 1 }] },
    { name: "Kit pesas 20kg", base: 299, disc: 35, variants: [{ label: "com barra", mult: 1 }] },
  ],
  "Esportes": [
    { name: "Halteres 2x10kg", base: 249, disc: 30, variants: [{ label: "emborrachado", mult: 1 }] },
    { name: "Barra de pull-up", base: 129, disc: 35, variants: [{ label: "parede", mult: 1 }] },
    { name: "Camisa de futebol", base: 299, disc: 20, variants: [{ label: "oficial", mult: 1 }] },
    { name: "Bola de basquete", base: 119, disc: 25, variants: [{ label: "oficial", mult: 1 }] },
  ],
  "Pet": [
    { name: "Brinquedo bola pet", base: 49, disc: 40, variants: [{ label: "resistente", mult: 1 }] },
    { name: "Comedouro automático", base: 299, disc: 30, variants: [{ label: "5L", mult: 1 }] },
    { name: "Shampoo pet 1L", base: 39.9, disc: 35, variants: [{ label: "neutro", mult: 1 }] },
  ],
  "Brinquedos": [
    { name: "Lego Classic", base: 199, disc: 25, variants: [{ label: "caixa criativa", mult: 1 }] },
    { name: "Pista Hot Wheels", base: 149, disc: 35, variants: [{ label: "loop", mult: 1 }] },
    { name: "Cubo mágico", base: 59, disc: 40, variants: [{ label: "3x3", mult: 1 }] },
    { name: "Jogo de tabuleiro", base: 129, disc: 30, variants: [{ label: "família", mult: 1 }] },
  ],
  "Bebês": [
    { name: "Kit mamadeira", base: 129, disc: 25, variants: [{ label: "3 peças", mult: 1 }] },
    { name: "Cadeira de carro", base: 899, disc: 22, variants: [{ label: "0 a 36 meses", mult: 1 }] },
    { name: "Trocador portátil", base: 149, disc: 35, variants: [{ label: "dobrável", mult: 1 }] },
  ],
  "Ferramentas": [
    { name: "Esmerilhadeira", base: 329, disc: 25, variants: [{ label: "750W", mult: 1 }] },
    { name: "Fita métrica laser", base: 149, disc: 30, variants: [{ label: "40m", mult: 1 }] },
    { name: "Caixa de ferramentas", base: 199, disc: 35, variants: [{ label: "214 peças", mult: 1 }] },
  ],
  "Automotivo": [
    { name: "Pneu aro 16", base: 399, disc: 15, variants: [{ label: "unidade", mult: 1 }] },
    { name: "Bateria automotiva 60Ah", base: 499, disc: 20, variants: [{ label: "selada", mult: 1 }] },
    { name: "Suporte de celular veicular", base: 89, disc: 40, variants: [{ label: "magnético", mult: 1 }] },
  ],
  "Livros & Papelaria": [
    { name: "Box Harry Potter", base: 399, disc: 30, variants: [{ label: "7 livros", mult: 1 }] },
    { name: "Caderno inteligente", base: 129, disc: 25, variants: [{ label: "reutilizável", mult: 1 }] },
    { name: "Mesa digitalizadora", base: 249, disc: 30, variants: [{ label: "A5", mult: 1 }] },
  ],
  "Mercado & Bebidas": [
    { name: "Leite em pó 800g", base: 39.9, disc: 20, variants: [{ label: "integral", mult: 1 }] },
    { name: "Chocolate 1kg", base: 49.9, disc: 30, variants: [{ label: "ao leite", mult: 1 }] },
    { name: "Feijão carioca 5kg", base: 39.9, disc: 25, variants: [{ label: "tipo 1", mult: 1 }] },
    { name: "Óleo de soja 900ml", base: 9.9, disc: 30, variants: [{ label: "pet", mult: 1 }] },
  ],
  "Jardim & Piscina": [
    { name: "Cortador de grama", base: 799, disc: 20, variants: [{ label: "elétrico", mult: 1 }] },
    { name: "Kit jardinagem", base: 129, disc: 35, variants: [{ label: "12 peças", mult: 1 }] },
    { name: "Bancos de madeira", base: 249, disc: 25, variants: [{ label: "par", mult: 1 }] },
  ],
  "Malas & Viagem": [
    { name: "Kit adaptador de tomada", base: 79, disc: 45, variants: [{ label: "universal", mult: 1 }] },
    { name: "Bolsas organizadoras", base: 59, disc: 40, variants: [{ label: "6 peças", mult: 1 }] },
  ],
  "Relógios & Acessórios": [
    { name: "Pulseira smartwatch", base: 49, disc: 40, variants: [{ label: "silicone", mult: 1 }] },
    { name: "Bolsa feminina", base: 199, disc: 35, variants: [{ label: "couro sintético", mult: 1 }] },
  ],
  "Ótica": [
    { name: "Lentes de contato diárias", base: 129, disc: 20, variants: [{ label: "30 un", mult: 1 }] },
    { name: "Armação de óculos", base: 149, disc: 30, variants: [{ label: "acetato", mult: 1 }] },
  ],
};

// ── 3º lote: "achadinhos" baratos (R$1,99 a R$59,99) — itens úteis e legais ──
const BARATOS_TPL: Record<string, Template[]> = {
  "Mercado & Bebidas": [
    { name: "Bala de goma mini", base: 2.49, disc: 20, variants: [{ label: "50g", mult: 1 }] },
    { name: "Bala de goma 100g", base: 5.99, disc: 20, variants: [{ label: "100g", mult: 1 }] },
    { name: "Chocolate barra 90g", base: 7.99, disc: 15, variants: [{ label: "ao leite", mult: 1 }, { label: "meio amargo", mult: 1 }] },
    { name: "Salgadinho de batata", base: 4.99, disc: 10, variants: [{ label: "60g", mult: 1 }] },
    { name: "Refrigerante lata 350ml", base: 3.99, disc: 10, variants: [{ label: "cola", mult: 1 }, { label: "guaraná", mult: 1 }] },
    { name: "Achocolatado 200g", base: 6.49, disc: 20, variants: [{ label: "tradicional", mult: 1 }] },
    { name: "Café solúvel 50g", base: 9.99, disc: 10, variants: [{ label: "tradicional", mult: 1 }] },
  ],
  "Casa & Cozinha": [
    { name: "Esponja de cozinha", base: 5.99, disc: 20, variants: [{ label: "6 un", mult: 1 }] },
    { name: "Pano de microfibra", base: 12.49, disc: 25, variants: [{ label: "3 un", mult: 1 }, { label: "5 un", mult: 1.5 }] },
    { name: "Saca-rolhas manual", base: 9.99, disc: 15, variants: [{ label: "inox", mult: 1 }] },
    { name: "Lâmpada LED 9W", base: 9.99, disc: 10, variants: [{ label: "bivolt", mult: 1 }] },
    { name: "Coador de café", base: 4.99, disc: 10, variants: [{ label: "nylon", mult: 1 }] },
    { name: "Porta-temperos acrílico", base: 24.99, disc: 20, variants: [{ label: "2 andares", mult: 1 }] },
    { name: "Pegador de panela silicone", base: 7.99, disc: 15, variants: [{ label: "par", mult: 1 }] },
  ],
  "Beleza": [
    { name: "Lixa de unha", base: 2.49, disc: 20, variants: [{ label: "4 un", mult: 1 }] },
    { name: "Pente desembaraçador", base: 9.99, disc: 15, variants: [{ label: "cabeleira", mult: 1 }] },
    { name: "Kit esponjas de maquiagem", base: 12.99, disc: 20, variants: [{ label: "5 peças", mult: 1 }] },
    { name: "Touca de banho", base: 6.99, disc: 15, variants: [{ label: "estampada", mult: 1 }] },
    { name: "Elásticos de cabelo", base: 7.99, disc: 25, variants: [{ label: "100 un", mult: 1 }] },
  ],
  "Livros & Papelaria": [
    { name: "Caneta esferográfica", base: 2.49, disc: 20, variants: [{ label: "azul", mult: 1 }, { label: "preta", mult: 1 }, { label: "vermelha", mult: 1 }] },
    { name: "Adesivos decorativos", base: 2.49, disc: 20, variants: [{ label: "10 un", mult: 1 }] },
    { name: "Borracha", base: 5.99, disc: 20, variants: [{ label: "4 un", mult: 1 }] },
    { name: "Corretivo", base: 3.99, disc: 10, variants: [{ label: "fita", mult: 1 }] },
    { name: "Caderno 96 folhas", base: 12.99, disc: 20, variants: [{ label: "universitário", mult: 1 }] },
    { name: "Lápis de cor", base: 14.99, disc: 20, variants: [{ label: "24 cores", mult: 1 }] },
  ],
  "Vestuário": [
    { name: "Meias cano baixo", base: 19.99, disc: 25, variants: [{ label: "5 pares", mult: 1 }] },
    { name: "Touca de inverno", base: 14.99, disc: 20, variants: [{ label: "preta", mult: 1 }, { label: "cinza", mult: 1 }] },
    { name: "Cinto de couro sintético", base: 24.99, disc: 20, variants: [{ label: "preto", mult: 1 }] },
  ],
  "Brinquedos": [
    { name: "Pião de madeira", base: 2.49, disc: 20, variants: [{ label: "clássico", mult: 1 }] },
    { name: "Adesivos infantis", base: 5.99, disc: 20, variants: [{ label: "10 un", mult: 1 }] },
    { name: "Bolinhas de gude", base: 5.99, disc: 20, variants: [{ label: "20 un", mult: 1 }] },
    { name: "Massinha 6 cores", base: 9.99, disc: 10, variants: [{ label: "blister", mult: 1 }] },
  ],
  "Ferramentas": [
    { name: "Fita isolante", base: 7.99, disc: 15, variants: [{ label: "2 un", mult: 1 }] },
    { name: "Parafusos kit", base: 12.99, disc: 20, variants: [{ label: "100 un", mult: 1 }] },
    { name: "Kit chaves hex", base: 14.99, disc: 20, variants: [{ label: "9 peças", mult: 1 }] },
  ],
  "Automotivo": [
    { name: "Pasta de polir automotiva", base: 9.99, disc: 15, variants: [{ label: "500g", mult: 1 }] },
    { name: "Limpa-vidros automotivo", base: 8.99, disc: 15, variants: [{ label: "500ml", mult: 1 }] },
  ],
  "Pet": [
    { name: "Bolinha pet", base: 6.99, disc: 20, variants: [{ label: "2 un", mult: 1 }] },
    { name: "Sache gato", base: 5.99, disc: 20, variants: [{ label: "3 un", mult: 1 }] },
  ],
  "Games": [
    { name: "Adesivos gamer", base: 5.99, disc: 20, variants: [{ label: "10 un", mult: 1 }] },
    { name: "Suporte de controle", base: 14.99, disc: 20, variants: [{ label: "mesa", mult: 1 }] },
  ],
  "Saúde & Bem-estar": [
    { name: "Pote organizador de remédios", base: 9.99, disc: 15, variants: [{ label: "semanal", mult: 1 }] },
    { name: "Bandagem elástica", base: 12.99, disc: 20, variants: [{ label: "7,5cm", mult: 1 }] },
    { name: "Protetor auricular", base: 6.99, disc: 15, variants: [{ label: "espuma", mult: 1 }] },
  ],
  "Jardim & Piscina": [
    { name: "Sementes de hortelã", base: 4.99, disc: 10, variants: [{ label: "pacote", mult: 1 }] },
    { name: "Luvas de jardinagem", base: 9.99, disc: 15, variants: [{ label: "M", mult: 1 }, { label: "G", mult: 1 }] },
    { name: "Regador 1L", base: 14.99, disc: 20, variants: [{ label: "plástico", mult: 1 }] },
  ],
  "Celulares": [
    { name: "Cabo USB-C 1m", base: 9.99, disc: 10, variants: [{ label: "preto", mult: 1 }, { label: "branco", mult: 1 }] },
    { name: "Suporte de celular de mesa", base: 12.99, disc: 20, variants: [{ label: "ajustável", mult: 1 }] },
    { name: "Capinha transparente", base: 14.99, disc: 25, variants: [{ label: "silicone", mult: 1 }] },
  ],
};

// Lojas que participam de cada categoria (têm afiliados / bom preço)
const POOLS: Record<string, string[]> = {  "Celulares": ["Amazon", "Shopee", "Mercado Livre", "AliExpress", "Samsung", "Xiaomi", "Motorola"],
  "Informática": ["Kabum", "Amazon", "Shopee", "AliExpress", "Pichau", "Terabyte"],
  "Áudio": ["Amazon", "Shopee", "AliExpress", "Mercado Livre", "Magazine Luiza"],
  "Games": ["Amazon", "Kabum", "Shopee", "AliExpress", "Magazine Luiza"],
  "TV & Vídeo": ["Amazon", "Casas Bahia", "Magazine Luiza", "Samsung", "Shopee"],
  "Eletrodomésticos": ["Magazine Luiza", "Casas Bahia", "Amazon", "Ponto", "Carrefour"],
  "Casa & Cozinha": ["Magazine Luiza", "Casas Bahia", "Amazon", "Shopee", "Carrefour"],
  "Móveis & Decoração": ["MadeiraMadeira", "Mobly", "Tok&Stok", "Westwing", "Etna", "Amazon"],
  "Vestuário": ["Renner", "Riachuelo", "C&A", "Shein", "AliExpress", "Hering", "Marisa", "Pernambucanas"],
  "Calçados": ["Netshoes", "Dafiti", "Zattini", "Centauro", "Shein", "Schutz", "Arezzo"],
  "Beleza": ["Beleza na Web", "Época Cosméticos", "Sephora", "Amazon", "Shopee", "AliExpress"],
  "Saúde & Bem-estar": ["Amazon", "Shopee", "iHerb", "Mercado Livre"],
  "Esportes": ["Centauro", "Netshoes", "Decathlon", "Kanui", "Amazon"],
  "Pet": ["Petz", "PetLove", "Cobasi", "Amazon", "Shopee"],
  "Brinquedos": ["Ri Happy", "PB Kids", "Amazon", "Shopee", "AliExpress"],
  "Bebês": ["Amazon", "Tricae", "Magazine Luiza", "Shopee"],
  "Ferramentas": ["Amazon", "Shopee", "Magazine Luiza", "Casas Bahia"],
  "Automotivo": ["Amazon", "Mercado Livre", "Shopee", "Carrefour"],
  "Livros & Papelaria": ["Amazon", "Shopee", "Mercado Livre"],
  "Mercado & Bebidas": ["Amazon", "Carrefour", "Pão de Açúcar", "Assaí"],
  "Jardim & Piscina": ["Amazon", "Shopee", "Casas Bahia", "Mercado Livre"],
  "Malas & Viagem": ["Amazon", "Dafiti", "Shopee", "AliExpress"],
  "Relógios & Acessórios": ["Amazon", "Shopee", "AliExpress", "Mercado Livre"],
  "Ótica": ["Amazon", "Shopee", "Mercado Livre", "Dafiti"],
  "Viagem": ["Decolar", "Booking", "Localiza", "Azul Viagens", "GetYourGuide", "Seguros Promo"],
};

// Lojas que aparecem nos pools mas não estão na lista principal (Ponto)
const EXTRA_STORES: Record<string, Store> = {
  Ponto: { name: "Ponto", network: "lomadee", trust: "conhecida", site: "https://www.pontofrio.com.br" },
};
// Rede usada no catálogo para lojas EXTRA (mantém compatibilidade)
const EXTRA_NETWORK: Record<string, string> = { Ponto: "lomadee" };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDeals(): Deal[] {
  const list: Deal[] = [];
  let id = 1;
  const now = Date.now();

  for (const cat of categories) {
    const tpls = [
      ...(BARATOS_TPL[cat.name] ?? []),
      ...(TPL[cat.name] ?? []),
      ...(EXTRA_TPL[cat.name] ?? []),
      ...expandMass(cat.name),
    ];
    // SÓ lojas que dão comissão (nada de marketing de graça).
    // Se a loja sorteada não tiver rede de afiliado, escolhe outra com rede.
    const poolAll = POOLS[cat.name] ?? ["Amazon", "Shopee"];
    const pool = poolAll.filter(
      (n) =>
        (storeByName(n) && storeByName(n)!.network) ||
        (EXTRA_STORES[n] && EXTRA_NETWORK[n]),
    );
    const finalPool = pool.length > 0 ? pool : ["Amazon", "Shopee"];
    const style = categoryStyle(cat.name);

    for (const t of tpls) {
      for (const v of t.variants) {
        const groupId = `g-${cat.name}-${t.name}-${v.label}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

        // base do preço (mesma para todas as lojas do grupo)
        const original = Math.round(t.base * v.mult * 100) / 100;
        const intended = original * (1 - t.disc / 100);
        const lo = original < 10 ? 0.55 : original < 100 ? 0.75 : 0.85;

        // ── PRODUTO EXCLUSIVO (1 loja) ou COMPARÁVEL (várias) ──
        // Alguns produtos só existem em 1 loja (ex.: bonequinho exclusivo
        // da Shopee) — ele aparece normalmente, mas SEM comparativo.
        const exclusivo =
          rng(id * 101 + cat.name.length * 13 + t.name.length * 5)() < 0.24;

        if (exclusivo) {
          // 1 loja apenas, sem groupId (não entra na disputa de preços)
          const storeName = finalPool[Math.floor(rng(id * 7 + v.label.length * 3)() * finalPool.length)];
          const st = storeByName(storeName) ?? EXTRA_STORES[storeName];
          const network = st?.network ?? EXTRA_NETWORK[storeName];
          const r = rng(id * 7919 + cat.name.length * 131 + t.name.length * 17);
          const jit = lo + r() * (1 - lo);
          const price = Math.round(intended * jit * 100) / 100;
          const units = 1 + Math.floor(r() * 600);
          const delivery =
            r() < 0.3 ? "Internacional - 12 a 20" : "Nacional - 2 a 5";
          const shipping = r() < 0.5 ? "Grátis" : `R$ ${10 + Math.floor(r() * 60)}`;
          const expiresHours = 3 + Math.floor(r() * 60);
          const coupon = t.coupon ?? (r() < 0.15 ? "RADAR10" : undefined);

          list.push({
            id: id++,
            title: `${t.name} ${v.label}`.trim(),
            store: storeName,
            category: cat.name,
            emoji: style.emoji,
            tile: style.tile,
            image: style.image,
            // sem groupId = produto exclusivo, sem comparativo
            originalPrice: original,
            price,
            coupon,
            url: st?.site ?? "https://www.amazon.com.br",
            network,
            badge: r() < 0.14 ? (shipping === "Grátis" ? "Envio grátis" : "Últimas unidades") : undefined,
            description: `${t.name} ${v.label} — disponível na ${storeName}. O radar sinaliza estoque e prazo pela loja.`,
            date: new Date(now - Math.floor(r() * 4) * 86400000)
              .toISOString()
              .slice(0, 10),
            featured: id <= 10,
            units,
            delivery,
            shipping,
            expiresAt: new Date(now + expiresHours * 3600000).toISOString(),
          });
          continue;
        }

        // ── COMPARÁVEL: sorteia 2 a 4 lojas (a 1ª tem o melhor preço) ──
        const nLojas = 2 + Math.floor(rng(id * 31 + cat.name.length * 7)() * 3);
        const shuffled = [...finalPool].sort(() => rng(id * 13 + v.label.length)() - 0.5);
        const lojas = shuffled.slice(0, Math.min(nLojas, shuffled.length));

        lojas.forEach((storeName, idx) => {
          const r = rng(id * 7919 + cat.name.length * 131 + t.name.length * 17 + idx * 997);
          // a 1ª loja tem o melhor preço; as demais de +3% a +18%
          const jit = lo + r() * (1 - lo);
          const competitor = idx === 0 ? 0 : 0.03 + r() * 0.15;
          const price =
            Math.round(intended * jit * (1 + competitor) * 100) / 100;

          const st = storeByName(storeName) ?? EXTRA_STORES[storeName];
          const network = st?.network ?? EXTRA_NETWORK[storeName];
          const units = 1 + Math.floor(r() * 600);
          const delivery =
            r() < 0.3 ? "Internacional - 12 a 20" : "Nacional - 2 a 5";
          const shipping = r() < 0.5 ? "Grátis" : `R$ ${10 + Math.floor(r() * 60)}`;
          const expiresHours = 3 + Math.floor(r() * 60);
          const badge =
            r() < 0.14
              ? shipping === "Grátis"
                ? "Envio grátis"
                : "Últimas unidades"
              : undefined;
          const coupon = t.coupon ?? (r() < 0.15 ? "RADAR10" : undefined);

          list.push({
            id: id++,
            title: `${t.name} ${v.label}`.trim(),
            store: storeName,
            category: cat.name,
            emoji: style.emoji,
            tile: style.tile,
            image: style.image,
            groupId,
            bestPrice: idx === 0,
            originalPrice: original,
            price,
            coupon,
            url: st?.site ?? "https://www.amazon.com.br",
            network,
            badge,
            description: `${t.name} ${v.label} — o radar comparou preços em ${lojas.length} lojas e encontrou esta como a opção mais vantajosa agora. Estoque e prazo sinalizados pela loja.`,
            date: new Date(now - Math.floor(r() * 4) * 86400000)
              .toISOString()
              .slice(0, 10),
            featured: id <= 10,
            units,
            delivery,
            shipping,
            expiresAt: new Date(now + expiresHours * 3600000).toISOString(),
          });
        });
      }
    }
  }

  return list;
}

export const deals: Deal[] = buildDeals();

export const trending = [
  "iphone15",
  "ps5",
  "airfryer",
  "smarttv 55",
  "tênis nike",
  "cafeteira",
  "fone bluetooth",
  "notebook i5",
  "geladeira frost free",
  "kindle",
];
