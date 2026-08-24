"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";

function remaining(expiresAt: string, now: number): {
  done: boolean;
  label: string;
} {
  const end = new Date(expiresAt).getTime();
  const diff = end - now;
  if (diff <= 0) return { done: true, label: "encerrado" };

  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  const today = new Date(now);
  const endDay = new Date(end);
  const sameDay =
    today.getFullYear() === endDay.getFullYear() &&
    today.getMonth() === endDay.getMonth() &&
    today.getDate() === endDay.getDate();

  if (sameDay) {
    const hh = String(endDay.getHours()).padStart(2, "0");
    const mm = String(endDay.getMinutes()).padStart(2, "0");
    return { done: false, label: `encerrando hoje, ${hh}:${mm}` };
  }
  if (days >= 2) return { done: false, label: `encerra em ${days}d` };
  if (hours >= 1) return { done: false, label: `encerra em ${hours}h ${mins % 60}min` };
  return { done: false, label: `encerra em ${mins}min` };
}

/** Selo de contagem regressiva da oferta (urgência) */
export default function Countdown({ expiresAt }: { expiresAt?: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return;
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, [expiresAt]);

  if (!expiresAt) return null;
  const { done, label } = remaining(expiresAt, now);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
        done
          ? "bg-zinc-800 text-zinc-400"
          : "bg-rose-500/15 text-rose-400"
      }`}
    >
      <Timer size={11} />
      {label}
    </span>
  );
}
