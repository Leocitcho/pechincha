import type { CapacitorConfig } from "@capacitor/cli";

// Configuração do Capacitor — é o que transforma o site em app nativo.
const config: CapacitorConfig = {
  // Mude para o identificador do SEU app (padrão: com.seuapp.app)
  appId: "com.pechincha.app",
  // Nome que aparece no celular
  appName: "Pechincha",
  // Pasta gerada por `npm run build` (export estático) que vira o app
  webDir: "out",
  server: {
    // Serve o app via https://localhost no Android — necessário para
    // que o Next.js funcione dentro do WebView
    androidScheme: "https",
  },
};

export default config;
