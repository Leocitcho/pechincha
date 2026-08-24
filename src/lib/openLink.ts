import { Browser } from "@capacitor/browser";

/**
 * Abre um link externo (a loja da oferta) de forma ROBUSTA.
 *
 * Ordem:
 *  1. @capacitor/browser → Custom Tab (Android) / nova aba (web).
 *     Import estático = plugin sempre disponível no bundle.
 *  2. Em nativo: window.open(url, "_system") → navegador do sistema.
 *  3. Nunca navegar o WebView inteiro (causa "This page couldn't load").
 *     Se tudo falhar em nativo, mostra a URL para o usuário abrir.
 */
function sanitize(raw: string): string {
  const u = (raw ?? "").trim();
  if (!u) return "";
  return /^https?:\/\//i.test(u) ? u : "https://" + u;
}

export async function openExternal(rawUrl: string) {
  const url = sanitize(rawUrl);
  if (!url) return;

  const isNativeApp =
    typeof window !== "undefined" &&
    window.Capacitor?.isNativePlatform?.() === true;

  // 1) plugin Browser (Custom Tab no Android; no web vira nova aba)
  try {
    await Browser.open({ url });
    return;
  } catch (e) {
    console.warn("[openExternal] Browser falhou, tentando alternativa:", e);
  }

  // 2) navegador do sistema (apenas nativo)
  if (isNativeApp) {
    try {
      window.open(url, "_system");
      return;
    } catch (e) {
      console.warn("[openExternal] _system falhou:", e);
    }
    // 3) ÚLTIMO RECURSO: mostra a URL (nunca navega o WebView inteiro)
    window.alert("Abra esta página no seu navegador:\n" + url);
    return;
  }

  // web: abre em nova aba
  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (!win) window.location.href = url;
}
