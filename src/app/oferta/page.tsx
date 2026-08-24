"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import DealDetail from "@/components/DealDetail";

function OfertaContent() {
  const searchParams = useSearchParams();
  const id = Number(searchParams.get("id"));

  return (
    <div className="pb-4">
      <header className="flex items-center justify-between pt-4">
        <Link
          href="/ofertas"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-300 active:bg-zinc-800"
          aria-label="Voltar"
        >
          <ArrowLeft size={18} />
        </Link>
        <span className="text-xs font-medium text-zinc-500">Oferta</span>
      </header>

      <div className="mt-3">
        <DealDetail dealId={id} />
      </div>
    </div>
  );
}

export default function OfertaPage() {
  return (
    <Suspense
      fallback={
        <div className="pb-4 pt-4">
          <div className="h-10 w-10 animate-pulse rounded-full bg-zinc-800" />
        </div>
      }
    >
      <OfertaContent />
    </Suspense>
  );
}
