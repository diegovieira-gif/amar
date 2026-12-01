import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import { THEME_INIT_SCRIPT } from "@/context/theme-context";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "AMAR", template: "%s | AMAR" },
  description: "Aplicativo da Mulher Aracajuana — serviços, acolhimento e rede de proteção da Sermulher, Prefeitura de Aracaju.",
  applicationName: "AMAR",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "AMAR" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "AMAR",
    title: "AMAR — Aplicativo da Mulher Aracajuana",
    description: "Serviços, acolhimento e rede de proteção da Sermulher, Prefeitura de Aracaju.",
    images: [{ url: "/icon-512x512.png", width: 512, height: 512, alt: "AMAR" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#e11d48",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Aplica o tema salvo antes da primeira pintura (evita troca de cor ao carregar) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display -- fonte de ícones global no layout raiz; display=block evita mostrar o nome do ícone em texto enquanto carrega */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <Providers>
          <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}>
            <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-4">
              <TopBar />
              {children}
              <BottomNav />
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
