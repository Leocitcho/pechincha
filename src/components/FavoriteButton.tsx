"use client";

import { useFavorites } from "@/lib/favorites";

export default function FavoriteButton({ id }: { id: number }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(id);

  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-colors ${
        fav
          ? "bg-rose-500 text-white active:bg-rose-600"
          : "bg-zinc-800 text-zinc-200 active:bg-zinc-700"
      }`}
    >
      {fav ? "♥ Favoritada" : "☆ Favoritar oferta"}
    </button>
  );
}
