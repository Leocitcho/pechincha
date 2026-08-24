// Segmentos (temas) que agrupam categorias — "feed por segmento"
// estilo Pelando/Promobit (ex.: Mundo Gamer, Casa...).
export type Segment = {
  id: string;
  name: string;
  emoji: string;
  cats: string[];
  /** se preenchido, o segmento é por faixa de preço (achadinhos) */
  maxPrice?: number;
};

export const segments: Segment[] = [
  { id: "tech", name: "Tecnologia", emoji: "📱", cats: ["Celulares", "Informática", "Áudio", "TV & Vídeo", "Games"] },
  { id: "casa", name: "Casa & Cozinha", emoji: "🍳", cats: ["Casa & Cozinha", "Eletrodomésticos", "Móveis & Decoração", "Jardim & Piscina"] },
  { id: "moda", name: "Moda", emoji: "👕", cats: ["Vestuário", "Calçados"] },
  { id: "beleza", name: "Beleza & Saúde", emoji: "💄", cats: ["Beleza", "Saúde & Bem-estar"] },
  { id: "pet", name: "Pet", emoji: "🐾", cats: ["Pet"] },
  { id: "kids", name: "Kids", emoji: "🧸", cats: ["Brinquedos", "Bebês"] },
  { id: "auto", name: "Automotivo & Ferramentas", emoji: "🚗", cats: ["Automotivo", "Ferramentas"] },
  { id: "viagem", name: "Viagem & Papelaria", emoji: "🧳", cats: ["Viagem", "Malas & Viagem", "Livros & Papelaria", "Relógios & Acessórios", "Ótica"] },
  { id: "achadinhos", name: "Achadinhos", emoji: "🛒", cats: [], maxPrice: 59.99 },
];

export function segmentById(id: string): Segment | undefined {
  return segments.find((s) => s.id === id);
}
