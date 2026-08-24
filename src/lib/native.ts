// Detecta se o código está rodando dentro do app nativo (Capacitor)
// ou no navegador. Útil para esconder/mostrar recursos específicos.
declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform?: () => boolean;
    };
  }
}

export function isNative(): boolean {
  if (typeof window === "undefined") return false;
  return window.Capacitor?.isNativePlatform?.() ?? false;
}
