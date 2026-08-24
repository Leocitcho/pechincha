"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Radar, Tag, Ticket, Settings, type LucideIcon } from "lucide-react";

const tabs: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Radar", icon: Radar },
  { href: "/ofertas", label: "Ofertas", icon: Tag },
  { href: "/cupons", label: "Cupons", icon: Ticket },
  { href: "/config", label: "Config", icon: Settings },
];

export default function TabBar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50">
      <div className="mx-auto w-full max-w-md border-t border-zinc-800 bg-zinc-950/90 pb-safe backdrop-blur-xl">
        <div className="flex items-stretch justify-around">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className="relative flex flex-1 flex-col items-center gap-1 py-2.5"
              >
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                    active
                      ? "bg-brand-400/15 text-brand-400"
                      : "text-zinc-600"
                  }`}
                >
                  <Icon size={19} strokeWidth={active ? 2.4 : 2} />
                </span>
                <span
                  className={`text-[10px] font-medium ${
                    active ? "text-brand-400" : "text-zinc-600"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
