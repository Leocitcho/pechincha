"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// Curtidas base (simuladas, determinísticas por produto) para o "feed em alta".
// Quando o Supabase entrar, isso vira contagem real vinda do banco.
function baseLikes(id: number): number {
  let h = id * 2654435761;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return 40 + (Math.abs(h) % 1000);
}

const LikesContext = createContext<{
  liked: number[];
  toggle: (id: number) => void;
  isLiked: (id: number) => boolean;
  totalLikes: (id: number) => number;
}>({
  liked: [],
  toggle: () => {},
  isLiked: () => false,
  totalLikes: () => 0,
});

export function LikesProvider({ children }: { children: ReactNode }) {
  const [liked, setLiked] = useState<number[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("pechincha_likes");
      if (raw) setLiked(JSON.parse(raw));
    } catch {
      // ignora
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("pechincha_likes", JSON.stringify(liked));
  }, [liked]);

  const toggle = (id: number) =>
    setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const isLiked = (id: number) => liked.includes(id);

  const totalLikes = (id: number) => baseLikes(id) + (liked.includes(id) ? 1 : 0);

  return (
    <LikesContext.Provider value={{ liked, toggle, isLiked, totalLikes }}>
      {children}
    </LikesContext.Provider>
  );
}

export function useLikes() {
  return useContext(LikesContext);
}
