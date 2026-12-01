import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Telas com conteúdo provisório (contatos fictícios, botões sem ação).
// Ficam fora do ar até receberem conteúdo real; para reativar, remova a rota desta lista.
const ROTAS_EM_CONSTRUCAO = [
  "/menu/central-atendimento",
  "/menu/cursos-certificados",
  "/menu/empreendedorismo",
  "/menu/assistencia-delivery",
  "/menu/sobre",
  "/comunidade",
  "/comunidade/:id",
  "/contatos/avaliacao",
];

// Content Security Policy: só o próprio site, as fontes do Google e os embeds usados
// (Instagram, Google Maps e o painel SOS da Sermulher na Ouvidoria).
// 'unsafe-inline' em script-src é exigido pelos scripts inline do Next (App Router sem nonce)
// e pelo script de tema; 'unsafe-eval' só em desenvolvimento.
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "frame-src https://www.instagram.com https://www.google.com https://maps.google.com https://sosmulher-sermulher.aracaju.se.gov.br",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  poweredByHeader: false,
  async redirects() {
    return [
      ...ROTAS_EM_CONSTRUCAO.map((source) => ({ source, destination: "/", permanent: false })),
      // /novidades duplicava /campanhas com campos que não existem no CMS
      { source: "/novidades", destination: "/campanhas", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Microfone: gravação do Sonho e painel SOS da Ouvidoria (iframe). Câmera só para o painel SOS.
          {
            key: "Permissions-Policy",
            value: 'microphone=(self "https://sosmulher-sermulher.aracaju.se.gov.br"), camera=("https://sosmulher-sermulher.aracaju.se.gov.br"), geolocation=()',
          },
        ],
      },
    ];
  },
  images: {
    // Imagens do Directus passam por /api/assets (mesma origem); não há otimizador nem hosts remotos liberados.
    unoptimized: true,
  },
};

export default nextConfig;
