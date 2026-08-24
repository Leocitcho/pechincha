"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  PackageX,
  RotateCcw,
  Star,
  MousePointerClick,
  LogOut,
  Lock,
  RefreshCw,
  Save,
  X,
  Users,
  Package,
} from "lucide-react";
import { categories, defaultTile } from "@/data/deals";
import {
  adminFetchAll,
  adminSave,
  adminDelete,
  adminSetStatus,
  hasCloudCheck,
  type AdminProduct,
} from "@/lib/admin";
import {
  adminGetPartners,
  adminSavePartner,
  adminDeletePartner,
  type Partner,
} from "@/lib/api";

const networks = [
  "amazon",
  "shopee",
  "magalu",
  "mercadolivre",
  "americanas",
  "netshoes",
  "centauro",
  "hotmart",
  "lomadee",
  "outro",
];

const statusColors: Record<string, string> = {
  ativo: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  esgotado: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
  rascunho: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const emptyForm: AdminProduct = {
  title: "",
  store: "",
  category: "Celulares",
  image: "",
  original_price: 0,
  price: 0,
  coupon: "",
  affiliate_url: "",
  network: "",
  badge: "",
  description: "",
  status: "ativo",
  featured: false,
  sort_order: 0,
  clicks: 0,
  units: undefined,
  delivery: "",
  shipping: "",
  expires_at: "",
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminProduct>(emptyForm);
  const [cloud, setCloud] = useState(true);
  const [saved, setSaved] = useState(false);

  // aba: "produtos" | "parceiros"
  const [tab, setTab] = useState<"produtos" | "parceiros">("produtos");

  // parceiros
  const [partners, setPartners] = useState<
    (Partner & { eventos: number; cliques: number })[]
  >([]);
  const [partnerFormOpen, setPartnerFormOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<number | null>(null);
  const [pForm, setPForm] = useState({
    nome: "",
    codigo: "",
    tipo: "influencer",
    cor: "#a3e635",
    emoji: "🤝",
    descricao: "",
    cupom: "",
    ativo: true,
  });

  const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "admin123";

  useEffect(() => {
    setCloud(hasCloudCheck());
    if (sessionStorage.getItem("admin_auth") === "ok") {
      setAuthed(true);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await adminFetchAll();
    setProducts(list);
    setLoading(false);
  }, []);

  const loadPartners = useCallback(async () => {
    const list = await adminGetPartners();
    setPartners(list);
  }, []);

  useEffect(() => {
    if (authed) {
      load();
      loadPartners();
    }
  }, [authed, load, loadPartners]);

  // ---- parceiros ----
  const openNewPartner = () => {
    setEditingPartner(null);
    setPForm({
      nome: "",
      codigo: "",
      tipo: "influencer",
      cor: "#a3e635",
      emoji: "🤝",
      descricao: "",
      cupom: "",
      ativo: true,
    });
    setPartnerFormOpen(true);
  };

  const openEditPartner = (p: Partner) => {
    setEditingPartner(p.id);
    setPForm({
      nome: p.nome,
      codigo: p.codigo,
      tipo: p.tipo ?? "influencer",
      cor: p.cor ?? "#a3e635",
      emoji: p.emoji ?? "🤝",
      descricao: p.descricao ?? "",
      cupom: p.cupom ?? "",
      ativo: p.ativo,
    });
    setPartnerFormOpen(true);
  };

  const savePartner = async () => {
    if (!pForm.nome.trim() || !pForm.codigo.trim()) {
      setError("Preencha o nome e o código do parceiro (ex.: LEO).");
      return;
    }
    setError("");
    const ok = await adminSavePartner({
      id: editingPartner ?? undefined,
      ...pForm,
    });
    if (ok) {
      setPartnerFormOpen(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      loadPartners();
    } else {
      setError("Não foi possível salvar. Código pode já existir — use outro.");
    }
  };

  const removePartner = async (p: Partner) => {
    if (!confirm(`Excluir parceiro "${p.nome}"? Os registros de cliques dele somem.`))
      return;
    await adminDeletePartner(p.id);
    loadPartners();
  };

  const tryLogin = () => {
    if (password === adminPassword) {
      sessionStorage.setItem("admin_auth", "ok");
      setAuthed(true);
      setError("");
    } else {
      setError("Senha incorreta");
    }
  };

  const logout = () => {
    sessionStorage.removeItem("admin_auth");
    setAuthed(false);
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  };

  const openEdit = (p: AdminProduct) => {
    setEditingId(p.id ?? null);
    setForm({ ...p });
    setFormOpen(true);
  };

  const save = async () => {
    if (!form.title.trim() || !form.store.trim() || form.price <= 0) {
      setError("Preencha título, loja e preço (maior que 0).");
      return;
    }
    setError("");
    const ok = await adminSave({ ...form, id: editingId ?? undefined });
    if (ok) {
      setFormOpen(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      load();
    } else {
      setError("Não foi possível salvar. Confira a conexão com o Supabase.");
    }
  };

  const remove = async (p: AdminProduct) => {
    if (!confirm(`Excluir "${p.title}"?`)) return;
    await adminDelete(p.id!);
    load();
  };

  const flipStatus = async (p: AdminProduct) => {
    const next = p.status === "ativo" ? "esgotado" : "ativo";
    await adminSetStatus(p.id!, next);
    load();
  };

  const set = (k: keyof AdminProduct, v: unknown) =>
    setForm((f) => ({ ...f, [k]: v }));

  if (!authed) {
    return (
      <div className="flex min-h-dvh flex-col px-4 pt-4">
        <header className="flex items-center justify-between pt-2">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200/80 bg-white text-zinc-600 shadow-sm active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            aria-label="Voltar"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Painel de Ofertas
          </h1>
        </header>

        <div className="mt-16 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <Lock size={20} />
          </div>
          <h2 className="mt-4 text-center text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Área restrita
          </h2>
          <p className="mt-1 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Digite a senha de administrador para gerenciar os produtos
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tryLogin()}
            placeholder="Senha"
            className="mt-5 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
          {error && (
            <p className="mt-2 text-center text-xs font-medium text-rose-500">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={tryLogin}
            className="mt-3 w-full rounded-2xl bg-brand-600 py-3 text-sm font-semibold text-white active:bg-brand-700"
          >
            Entrar
          </button>
          {!cloud && (
            <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-center text-[11px] leading-relaxed text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              ⚠️ O Supabase ainda não está configurado (faltam as chaves no
              .env.local). O painel só funciona depois da configuração — veja o
              README.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-6 pt-4">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
          Painel de Ofertas
        </h1>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 shadow-sm active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        >
          <LogOut size={13} /> Sair
        </button>
      </header>

      {/* Abas */}
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-zinc-100 p-1 dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => setTab("produtos")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition-colors ${
            tab === "produtos"
              ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          <Package size={14} /> Produtos
        </button>
        <button
          type="button"
          onClick={() => setTab("parceiros")}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition-colors ${
            tab === "parceiros"
              ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          <Users size={14} /> Parceiros
        </button>
      </div>

      {tab === "parceiros" ? (
        <ParceirosSection
          partners={partners}
          formOpen={partnerFormOpen}
          editingPartner={editingPartner}
          pForm={pForm}
          saved={saved}
          error={error}
          onOpenNew={openNewPartner}
          onEdit={openEditPartner}
          onDelete={removePartner}
          onCloseForm={() => setPartnerFormOpen(false)}
          onFormChange={(k, v) => setPForm((f) => ({ ...f, [k]: v }))}
          onSave={savePartner}
          onRefresh={loadPartners}
        />
      ) : (
        <>
      {/* Ações */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={openNew}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3 text-sm font-semibold text-white active:bg-brand-700"
        >
          <Plus size={16} /> Adicionar produto
        </button>
        <button
          type="button"
          onClick={load}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-zinc-600 shadow-sm active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          aria-label="Recarregar"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {saved && (
        <p className="mt-3 rounded-2xl bg-emerald-50 p-3 text-center text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          ✅ Salvo! O app já mostra a atualização.
        </p>
      )}

      {!cloud && (
        <div className="mt-4 rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
          ⚠️ <strong>Nuvem não configurada.</strong> Adicione as chaves do
          Supabase no arquivo <code>.env.local</code> e rode{" "}
          <code>npm run build</code> de novo para o painel funcionar. Sem isso,
          o app mostra os produtos de exemplo.
        </div>
      )}

      {/* Resumo */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-lg font-bold text-emerald-500">
            {products.filter((p) => p.status === "ativo").length}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Ativos</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-lg font-bold text-rose-500">
            {products.filter((p) => p.status === "esgotado").length}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Esgotados</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-lg font-bold text-brand-500">
            {products.reduce((a, p) => a + p.clicks, 0)}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Cliques</p>
        </div>
      </div>

      {/* Formulário */}
      {formOpen && (
        <div className="mt-5 rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
              {editingId ? "Editar produto" : "Novo produto"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 active:bg-zinc-100 dark:active:bg-zinc-800"
              aria-label="Fechar"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Título">
                <input
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Ex.: iPhone 13 128GB"
                  className={inputCls}
                />
              </Field>
              <Field label="Loja">
                <input
                  value={form.store}
                  onChange={(e) => set("store", e.target.value)}
                  placeholder="Ex.: Amazon"
                  className={inputCls}
                />
              </Field>
            </div>

            <Field label="Categoria">
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className={inputCls}
              >
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Foto do produto (URL)"
              hint="Cole a URL da imagem real da loja. Se vazio, usa a foto padrão da categoria."
            >
              <input
                value={form.image ?? ""}
                onChange={(e) => set("image", e.target.value)}
                placeholder="https://.../produto.jpg"
                className={inputCls}
              />
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Preço original (R$)">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.original_price || ""}
                  onChange={(e) => set("original_price", Number(e.target.value))}
                  className={inputCls}
                />
              </Field>
              <Field label="Preço com desconto (R$)">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price || ""}
                  onChange={(e) => set("price", Number(e.target.value))}
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Cupom (opcional)">
                <input
                  value={form.coupon ?? ""}
                  onChange={(e) => set("coupon", e.target.value)}
                  placeholder="Ex.: AMZ15"
                  className={inputCls}
                />
              </Field>
              <Field label="Selo (opcional)">
                <input
                  value={form.badge ?? ""}
                  onChange={(e) => set("badge", e.target.value)}
                  placeholder="Ex.: Envio grátis"
                  className={inputCls}
                />
              </Field>
            </div>

            <Field label="Rede de afiliados (opcional)">
              <select
                value={form.network ?? ""}
                onChange={(e) => set("network", e.target.value)}
                className={inputCls}
              >
                <option value="">Sem afiliação</option>
                {networks.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Link de afiliado (opcional)"
              hint="Se vazio, o botão 'Comprar' usa a URL do produto"
            >
              <input
                value={form.affiliate_url ?? ""}
                onChange={(e) => set("affiliate_url", e.target.value)}
                placeholder="https://.../?tag=seuafiliado"
                className={inputCls}
              />
            </Field>

            <Field label="Descrição">
              <textarea
                value={form.description ?? ""}
                onChange={(e) => set("description", e.target.value)}
                rows={2}
                className={inputCls}
              />
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Unidades neste preço (urgência)">
                <input
                  type="number"
                  min="0"
                  value={form.units ?? ""}
                  onChange={(e) => set("units", Number(e.target.value))}
                  placeholder="Ex.: 9"
                  className={inputCls}
                />
              </Field>
              <Field label="Prazo de entrega">
                <input
                  value={form.delivery ?? ""}
                  onChange={(e) => set("delivery", e.target.value)}
                  placeholder="Ex.: Nacional - 2 a 5"
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Frete">
                <input
                  value={form.shipping ?? ""}
                  onChange={(e) => set("shipping", e.target.value)}
                  placeholder="Grátis ou R$ 56"
                  className={inputCls}
                />
              </Field>
              <Field label="Fim da oferta (data/hora)">
                <input
                  type="datetime-local"
                  value={form.expires_at ? form.expires_at.slice(0, 16) : ""}
                  onChange={(e) =>
                    set("expires_at", e.target.value ? new Date(e.target.value).toISOString() : "")
                  }
                  className={inputCls}
                />
              </Field>
            </div>

            <label className="flex items-center gap-2 py-1 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              <Star size={14} className="text-amber-400" /> Destacar na home
            </label>

            {error && (
              <p className="text-xs font-medium text-rose-500">{error}</p>
            )}

            <button
              type="button"
              onClick={save}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3 text-sm font-semibold text-white active:bg-brand-700"
            >
              <Save size={15} /> Salvar produto
            </button>
          </div>
        </div>
      )}

      {/* Lista de produtos */}
      <div className="mt-5 space-y-2.5">
        {loading && (
          <div className="space-y-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
            ))}
          </div>
        )}

        {!loading && products.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            Nenhum produto ainda. Toque em{" "}
            <strong>+ Adicionar produto</strong> para começar! 🚀
          </p>
        )}

        {!loading &&
          products.map((p) => (
            <div
              key={p.id}
              className={`rounded-2xl border p-3 shadow-sm ${
                p.status === "esgotado"
                  ? "border-rose-200 bg-rose-50/50 opacity-80 dark:border-rose-500/30 dark:bg-rose-500/5"
                  : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                    defaultTile
                  }`}
                >
                  {categories.find((c) => c.name === p.category)?.emoji ?? "🛍️"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {p.title}
                  </p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {p.store} · R$ {p.price.toFixed(2).replace(".", ",")}
                    {p.network ? ` · ${p.network}` : ""}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusColors[p.status]}`}
                    >
                      {p.status}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <MousePointerClick size={10} /> {p.clicks} cliques
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-zinc-100 py-2 text-xs font-semibold text-zinc-700 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  <Pencil size={13} /> Editar
                </button>
                <button
                  type="button"
                  onClick={() => flipStatus(p)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold ${
                    p.status === "ativo"
                      ? "bg-rose-100 text-rose-700 active:bg-rose-200 dark:bg-rose-500/15 dark:text-rose-400"
                      : "bg-emerald-100 text-emerald-700 active:bg-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400"
                  }`}
                >
                  {p.status === "ativo" ? (
                    <>
                      <PackageX size={13} /> Marcar esgotado
                    </>
                  ) : (
                    <>
                      <RotateCcw size={13} /> Reativar
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => remove(p)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-zinc-100 py-2 text-xs font-semibold text-zinc-500 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  <Trash2 size={13} /> Excluir
                </button>
              </div>
            </div>
          ))}
      </div>

      <p className="mt-6 text-center text-[11px] text-zinc-400 dark:text-zinc-600">
        Reposição diária: marque como <strong>esgotado</strong> e adicione o
        próximo — o app atualiza sozinho, sem gerar APK novo.
      </p>
        </>
      )}
    </div>
  );
}

// ── Seção de Parceiros (influencers) ─────────────────────────

type PForm = {
  nome: string;
  codigo: string;
  tipo: string;
  cor: string;
  emoji: string;
  descricao: string;
  cupom: string;
  ativo: boolean;
};

function ParceirosSection({
  partners,
  formOpen,
  editingPartner,
  pForm,
  saved,
  error,
  onOpenNew,
  onEdit,
  onDelete,
  onCloseForm,
  onFormChange,
  onSave,
  onRefresh,
}: {
  partners: (Partner & { eventos: number; cliques: number })[];
  formOpen: boolean;
  editingPartner: number | null;
  pForm: PForm;
  saved: boolean;
  error: string;
  onOpenNew: () => void;
  onEdit: (p: Partner) => void;
  onDelete: (p: Partner) => void;
  onCloseForm: () => void;
  onFormChange: (k: keyof PForm, v: string | boolean) => void;
  onSave: () => void;
  onRefresh: () => void;
}) {
  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenNew}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3 text-sm font-semibold text-white active:bg-brand-700"
        >
          <Plus size={16} /> Novo parceiro
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-zinc-600 shadow-sm active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          aria-label="Recarregar parceiros"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {saved && (
        <p className="mt-3 rounded-2xl bg-emerald-50 p-3 text-center text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          ✅ Parceiro salvo! O app já mostra ele na aba Cupons.
        </p>
      )}

      <p className="mt-3 rounded-2xl bg-zinc-100 p-3 text-[11px] leading-relaxed text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
        💡 O <strong>código</strong> vira o link de convite do parceiro:{" "}
        <code className="text-brand-400">app.pechincha.com/?p=CODIGO</code>.
        Quem abrir esse link fica vinculado ao parceiro — cada clique em
        produto conta como indicação dele. O <strong>cupom</strong> é o código
        exclusivo que aparece na aba Cupons com o nome dele.
      </p>

      {/* Formulário */}
      {formOpen && (
        <div className="mt-4 rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
              {editingPartner ? "Editar parceiro" : "Novo parceiro"}
            </h2>
            <button
              type="button"
              onClick={onCloseForm}
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 active:bg-zinc-100 dark:active:bg-zinc-800"
              aria-label="Fechar"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <Field label="Nome (como aparece no app)">
              <input
                value={pForm.nome}
                onChange={(e) => onFormChange("nome", e.target.value)}
                placeholder="Ex.: Leona (a Pechincheira)"
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="Código do convite"
                hint="Sem espaço, ex.: LEO"
              >
                <input
                  value={pForm.codigo}
                  onChange={(e) =>
                    onFormChange("codigo", e.target.value.toUpperCase())
                  }
                  placeholder="LEO"
                  className={inputCls}
                />
              </Field>
              <Field label="Cupom exclusivo">
                <input
                  value={pForm.cupom}
                  onChange={(e) =>
                    onFormChange("cupom", e.target.value.toUpperCase())
                  }
                  placeholder="Ex.: LEO10"
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Emoji do avatar">
                <input
                  value={pForm.emoji}
                  onChange={(e) => onFormChange("emoji", e.target.value)}
                  placeholder="🦸‍♀️"
                  className={inputCls}
                />
              </Field>
              <Field label="Cor de destaque">
                <input
                  type="color"
                  value={pForm.cor}
                  onChange={(e) => onFormChange("cor", e.target.value)}
                  className="h-11 w-full cursor-pointer rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800"
                />
              </Field>
            </div>
            <Field label="O que ela oferece (texto no app)">
              <input
                value={pForm.descricao}
                onChange={(e) => onFormChange("descricao", e.target.value)}
                placeholder="Ex.: Cupom LEO10 de 10% OFF na Amazon"
                className={inputCls}
              />
            </Field>
            <Field label="Tipo">
              <select
                value={pForm.tipo}
                onChange={(e) => onFormChange("tipo", e.target.value)}
                className={inputCls}
              >
                <option value="influencer">Influencer / Criadora de conteúdo</option>
                <option value="parceiro">Parceiro</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 py-1 text-sm text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={pForm.ativo}
                onChange={(e) => onFormChange("ativo", e.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              Ativo (aparece na aba Cupons)
            </label>

            {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

            <button
              type="button"
              onClick={onSave}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3 text-sm font-semibold text-white active:bg-brand-700"
            >
              <Save size={15} /> Salvar parceiro
            </button>
          </div>
        </div>
      )}

      {/* Resumo */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-lg font-bold text-brand-500">{partners.length}</p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Parceiros
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-lg font-bold text-emerald-500">
            {partners.reduce((a, p) => a + p.cliques, 0)}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Cliques indicados
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-lg font-bold text-rose-500">
            {partners.reduce((a, p) => a + p.eventos, 0)}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Eventos totais
          </p>
        </div>
      </div>

      {/* Lista */}
      <div className="mt-4 space-y-2.5">
        {partners.length === 0 && (
          <p className="rounded-2xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            Nenhum parceiro ainda. Toque em <strong>+ Novo parceiro</strong> e
            cadastre a influencer! 🚀
          </p>
        )}
        {partners.map((p) => (
          <div
            key={`pa-${p.id}`}
            className={`rounded-2xl border p-3 shadow-sm ${
              p.ativo
                ? "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                : "border-zinc-200 bg-zinc-50 opacity-70 dark:border-zinc-800 dark:bg-zinc-900/40"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
                style={{ background: `${p.cor ?? "#a3e635"}22` }}
              >
                {p.emoji ?? "🤝"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {p.nome}
                  {!p.ativo && (
                    <span className="ml-2 rounded-full bg-zinc-200 px-2 py-0.5 text-[9px] font-bold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      inativo
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  ?p={p.codigo} {p.cupom ? `· cupom ${p.cupom}` : ""}
                </p>
                <div className="mt-1 flex gap-1.5">
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                    {p.cliques} cliques
                  </span>
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-500">
                    {p.eventos} eventos
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => onEdit(p)}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-zinc-100 py-2 text-xs font-semibold text-zinc-700 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <Pencil size={13} /> Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(p)}
                className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-rose-100 py-2 text-xs font-semibold text-rose-600 active:bg-rose-200 dark:bg-rose-500/15 dark:text-rose-400"
              >
                <Trash2 size={13} /> Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-brand-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1 block text-[10px] text-zinc-400 dark:text-zinc-600">
          {hint}
        </span>
      )}
    </label>
  );
}
