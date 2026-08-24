export type Deal = {
  id: number;
  title: string;
  store: string;
  category: string;
  emoji: string;
  /** classes Tailwind para o fundo do tile colorido */
  tile: string;
  /** caminho/URL da foto do produto (se vazio, usa o tile com emoji) */
  image?: string;
  /** grupo de comparação: mesmo produto em várias lojas (disputa de preço) */
  groupId?: string;
  /** true se esta oferta é a mais barata do grupo */
  bestPrice?: boolean;
  originalPrice: number;
  price: number;
  /** cupom de desconto opcional */
  coupon?: string;
  /** link para a oferta na loja */
  url: string;
  /** link de afiliado (se diferente do link normal) */
  affiliateUrl?: string;
  /** rede de afiliados: amazon, shopee, magalu, mercadolivre, lomadee, aliexpress, hotmart... */
  network?: string;
  /** selo opcional (Envio grátis, Últimas unidades...) */
  badge?: string;
  description: string;
  /** data de publicação da oferta (ISO) */
  date: string;
  featured?: boolean;
  /** unidades restantes neste preço (urgência) */
  units?: number;
  /** prazo de entrega ex.: "Internacional - 12 a 20" */
  delivery?: string;
  /** frete ex.: "Grátis" ou "R$ 56" */
  shipping?: string;
  /** fim da oferta (ISO) p/ contagem regressiva */
  expiresAt?: string;
};
