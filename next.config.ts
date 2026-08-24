import type { NextConfig } from "next";

// `output: "export"` gera um site 100% estático em `out/`.
// É isso que o Capacitor empacota dentro do app nativo (Android/iOS).
const nextConfig: NextConfig = {
  output: "export",
  // Essencial para o Capacitor: garante que links terminem em `/index.html`
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Libera o hot-reload do modo dev quando o preview roda via proxy
  allowedDevOrigins: ["*.e2b.app", "localhost"],
};

export default nextConfig;
