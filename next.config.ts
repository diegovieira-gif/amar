import type { NextConfig } from "next";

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

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  poweredByHeader: false,
  async redirects() {
    return ROTAS_EM_CONSTRUCAO.map((source) => ({ source, destination: "/", permanent: false }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: '192.168.0.118',
        port: '',
        pathname: '/assets/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8055',
        pathname: '/assets/**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
