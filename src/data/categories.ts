// Categorias do radar — 24 categorias para cobrir "muitos universos".
export const categories: { name: string; emoji: string; image: string }[] = [
  { name: "Celulares", emoji: "📱", image: "/products/celulares.jpg" },
  { name: "Informática", emoji: "💻", image: "/products/informatica.jpg" },
  { name: "Áudio", emoji: "🎧", image: "/products/audio.jpg" },
  { name: "Games", emoji: "🎮", image: "/products/games.jpg" },
  { name: "TV & Vídeo", emoji: "📺", image: "/products/tv-video.jpg" },
  { name: "Eletrodomésticos", emoji: "🧊", image: "/products/eletrodomesticos.jpg" },
  { name: "Casa & Cozinha", emoji: "🍳", image: "/products/casa-cozinha.jpg" },
  { name: "Móveis & Decoração", emoji: "🛋️", image: "/products/moveis-decoracao.jpg" },
  { name: "Vestuário", emoji: "👕", image: "/products/vestuario.jpg" },
  { name: "Calçados", emoji: "👟", image: "/products/calcados.jpg" },
  { name: "Beleza", emoji: "💄", image: "/products/beleza.jpg" },
  { name: "Saúde & Bem-estar", emoji: "💊", image: "/products/saude-bem-estar.jpg" },
  { name: "Esportes", emoji: "🏋️", image: "/products/esportes.jpg" },
  { name: "Pet", emoji: "🐾", image: "/products/pet.jpg" },
  { name: "Brinquedos", emoji: "🧸", image: "/products/brinquedos.jpg" },
  { name: "Bebês", emoji: "🍼", image: "/products/bebes.jpg" },
  { name: "Ferramentas", emoji: "🔧", image: "/products/ferramentas.jpg" },
  { name: "Automotivo", emoji: "🚗", image: "/products/automotivo.jpg" },
  { name: "Livros & Papelaria", emoji: "📚", image: "/products/livros-papelaria.jpg" },
  { name: "Mercado & Bebidas", emoji: "🛒", image: "/products/mercado-bebidas.jpg" },
  { name: "Jardim & Piscina", emoji: "🪴", image: "/products/jardim-piscina.jpg" },
  { name: "Malas & Viagem", emoji: "🧳", image: "/products/malas-viagem.jpg" },
  { name: "Relógios & Acessórios", emoji: "⌚", image: "/products/relogios-acessorios.jpg" },
  { name: "Ótica", emoji: "👓", image: "/products/otica.jpg" },
  { name: "Viagem", emoji: "✈️", image: "/products/viagem.jpg" },
];

export const defaultTile =
  "bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400";

const categoryTiles: Record<string, string> = {
  "Celulares": "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  "Informática": "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  "Áudio": "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  "Games": "bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
  "TV & Vídeo": "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  "Eletrodomésticos": "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-400",
  "Casa & Cozinha": "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  "Móveis & Decoração": "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  "Vestuário": "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
  "Calçados": "bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-400",
  "Beleza": "bg-pink-100 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
  "Saúde & Bem-estar": "bg-teal-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
  "Esportes": "bg-lime-100 text-lime-600 dark:bg-lime-500/15 dark:text-lime-400",
  "Pet": "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  "Brinquedos": "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  "Bebês": "bg-purple-100 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
  "Ferramentas": "bg-stone-100 text-stone-600 dark:bg-stone-500/15 dark:text-stone-400",
  "Automotivo": "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
  "Livros & Papelaria": "bg-yellow-100 text-yellow-600 dark:bg-yellow-500/15 dark:text-yellow-400",
  "Mercado & Bebidas": "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  "Jardim & Piscina": "bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400",
  "Malas & Viagem": "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  "Relógios & Acessórios": "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
  "Ótica": "bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
  "Viagem": "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
};

export function categoryStyle(category: string): { emoji: string; tile: string; image: string } {
  const cat = categories.find((c) => c.name === category);
  return {
    emoji: cat?.emoji ?? "🛍️",
    tile: categoryTiles[category] ?? defaultTile,
    image: cat?.image ?? "",
  };
}
