"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";

type User = {
  id: string;
  email?: string;
  name?: string;
  avatar?: string;
};

type AuthCtx = {
  user: User | null;
  loading: boolean;
  signInGoogle: () => Promise<void>;
  signInApple: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx>({
  user: null,
  loading: false,
  signInGoogle: async () => {},
  signInApple: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  // Ao abrir, recupera sessão salva (se Supabase Auth ativo)
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session?.user;
      if (s) {
        setUser({
          id: s.id,
          email: s.email,
          name: s.user_metadata?.full_name ?? s.user_metadata?.name,
          avatar: s.user_metadata?.avatar_url,
        });
      }
    });
    // escuta mudanças de login/logout
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const s = session?.user;
      setUser(
        s
          ? {
              id: s.id,
              email: s.email,
              name: s.user_metadata?.full_name ?? s.user_metadata?.name,
              avatar: s.user_metadata?.avatar_url,
            }
          : null,
      );
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signInGoogle = async () => {
    if (!supabase) {
      alert("Login ainda não configurado. Ative o Supabase Auth (veja CONECTAR-SUPABASE.md).");
      return;
    }
    setLoading(true);
    try {
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
    } finally {
      setLoading(false);
    }
  };

  const signInApple = async () => {
    if (!supabase) {
      alert("Login ainda não configurado. Ative o Supabase Auth (veja CONECTAR-SUPABASE.md).");
      return;
    }
    setLoading(true);
    try {
      await supabase.auth.signInWithOAuth({
        provider: "apple",
        options: { redirectTo: window.location.origin },
      });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInGoogle, signInApple, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
