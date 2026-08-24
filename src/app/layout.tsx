import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { FavoritesProvider } from "@/lib/favorites";
import { LikesProvider } from "@/lib/likes";
import { AuthProvider } from "@/lib/auth";
import TabBar from "@/components/TabBar";

export const metadata: Metadata = {
  title: {
    default: "Pechincha",
    template: "%s · Pechincha",
  },
  description:
    "O radar de preços ativo: ofertas e descontos de vários sites em um só lugar. Preço normal ao lado do menor preço real — um clique e você compra direto na loja.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pechincha",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0a",
};

// Aplica o tema antes do primeiro paint: escuro por padrão (como o site),
// claro apenas se o usuário escolheu claramente no passado.
const themeEarlyScript = `try{var t=localStorage.getItem('theme');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeEarlyScript }} />
      </head>
      <body className="bg-zinc-100 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <ThemeProvider>
          <FavoritesProvider>
            <LikesProvider>
                <AuthProvider>
              <main className="mx-auto min-h-dvh w-full max-w-md px-4 pt-safe pb-28">
                {children}
              </main>
                  <TabBar />
                </AuthProvider>
            </LikesProvider>
          </FavoritesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
