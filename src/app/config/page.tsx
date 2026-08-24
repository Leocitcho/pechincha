"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Sun,
  Moon,
  Smartphone,
  Globe,
  Info,
  Bell,
  TrendingDown,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import Switch from "@/components/Switch";
import { useTheme } from "@/lib/theme";
import { isNative } from "@/lib/native";
import { useAuth } from "@/lib/auth";
import { hasCloud } from "@/lib/supabase";

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2 mt-6 px-1 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
      {children}
    </h2>
  );
}

function Row({
  icon: Icon,
  color,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  color: string;
  label: string;
  value?: string;
  href?: string;
}) {
  const content = (
    <>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {label}
      </span>
      {value && (
        <span className="text-xs text-zinc-400 dark:text-zinc-500">{value}</span>
      )}
      {href && <ChevronRight size={16} className="text-zinc-300 dark:text-zinc-600" />}
    </>
  );

  const cls =
    "flex w-full items-center gap-3 px-4 py-3.5 last:border-b-0";

  return (
    <li className="border-b border-zinc-100 last:border-b-0 dark:border-zinc-800/70">
      {href ? (
        <a href={href} className={cls}>
          {content}
        </a>
      ) : (
        <div className={cls}>{content}</div>
      )}
    </li>
  );
}

export default function ConfigPage() {
  const { theme, setTheme } = useTheme();
  const { user, loading, signInGoogle, signInApple, signOut } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [economy, setEconomy] = useState(false);
  const native = isNative();

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.05 } } }}
      className="pb-4"
    >
      <motion.header variants={fade} className="pt-4">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
          Configurações
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Preferências do app
        </p>
      </motion.header>

      {/* Perfil */}
      <motion.section variants={fade} className="mt-5">
        <div className="flex items-center gap-4 rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-500 to-fuchsia-500 text-lg font-bold text-white shadow-lg shadow-brand-600/25">
            AD
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">
              Alexandre Dev
            </p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              alexandre@exemplo.com.br
            </p>
          </div>
        </div>
      </motion.section>

      {/* CONTA */}
      <motion.section variants={fade} className="mt-5">
        <SectionTitle>Conta</SectionTitle>
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          {user ? (
            <div className="flex items-center gap-3">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={user.name ?? "usuário"}
                  className="h-12 w-12 rounded-full"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white">
                  {(user.name ?? user.email ?? "U").slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {user.name ?? "Cliente"}
                </p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {user.email ?? "conta conectada"}
                </p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="rounded-xl bg-zinc-100 px-3 py-2 text-xs font-semibold text-zinc-600 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
              >
                Sair
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Entre com sua conta
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Salve favoritos, alertas e receba recomendações personalizadas
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={signInGoogle}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white py-2.5 text-sm font-semibold text-zinc-700 active:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  <span className="text-base">G</span> Google
                </button>
                <button
                  type="button"
                  onClick={signInApple}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 text-sm font-semibold text-white active:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  🍎 Apple
                </button>
              </div>
              <p className="mt-2 text-[10px] text-zinc-400 dark:text-zinc-600">
                {loading
                  ? "Conectando..."
                  : "Login via Google/Apple (ativo após configurar Supabase Auth)"}
              </p>
            </>
          )}
        </div>
      </motion.section>

      {/* Aparência */}
      <motion.section variants={fade}>
        <SectionTitle>Aparência</SectionTitle>
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-800/70">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-medium transition-colors ${
                theme === "light"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <Sun size={15} /> Claro
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-medium transition-colors ${
                theme === "dark"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                  : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <Moon size={15} /> Escuro
            </button>
          </div>
        </div>
      </motion.section>

      {/* Preferências */}
      <motion.section variants={fade}>
        <SectionTitle>Preferências</SectionTitle>
        <div className="rounded-3xl border border-zinc-200/80 bg-white px-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <Switch
            checked={notifications}
            onChange={setNotifications}
            label="Notificações"
            description="Novas ofertas das suas lojas favoritas"
          />
          <Switch
            checked={priceAlerts}
            onChange={setPriceAlerts}
            label="Alertas de preço"
            description="Aviso quando uma oferta favoritada baixar de preço"
          />
          <Switch
            checked={economy}
            onChange={setEconomy}
            label="Modo economia"
            description="Reduz animações e atualizações em segundo plano"
          />
        </div>
      </motion.section>

      {/* Sobre o app */}
      <motion.section variants={fade}>
        <SectionTitle>Sobre o app</SectionTitle>
        <ul className="rounded-3xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <Row
            icon={Bell}
            color="bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
            label="Pechincha — radar de ofertas"
            value="Ativo"
          />
          <Row
            icon={Smartphone}
            color="bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-400"
            label="Rodando como app nativo"
            value={native ? "Sim 🎉" : "Não (navegador)"}
          />
          <Row
            icon={Globe}
            color="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
            label="Fonte dos produtos"
            value={hasCloud() ? "Nuvem (Supabase)" : "Exemplos locais"}
          />
          <Row
            icon={Info}
            color="bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
            label="Versão"
            value="1.0.0"
          />
        </ul>
      </motion.section>

      <motion.p
        variants={fade}
        className="mt-6 text-center text-[11px] text-zinc-400 dark:text-zinc-600"
      >
        Pechincha · nunca mais pague o preço cheio
      </motion.p>
    </motion.div>
  );
}
