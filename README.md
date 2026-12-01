# AMAR — Aplicativo da Mulher Aracajuana

App web (PWA) da **Secretaria Municipal do Respeito às Políticas para as Mulheres (Sermulher)** da Prefeitura de Aracaju. Reúne em um só lugar os serviços da rede de proteção à mulher: categorias e serviços (CRAM, orientação jurídica e psicológica, acolhimento), campanhas, projetos, cursos, contatos de emergência, a Ouvidoria (painel SOS) e o envio de "sonhos" por áudio.

## Arquitetura

```
Navegador ──► Next.js (este repositório, Coolify) ──► Directus (rede interna 192.168.0.118:8055)
                 │  páginas renderizadas no servidor           coleções amar_* (conteúdo)
                 │  /api/sonho  → grava áudio + registro       amar_sonhos (dados pessoais)
                 │  /api/assets → repassa imagens/vídeos
                 └─ /api/health → verificação do container
```

- **Next.js 16 (App Router)**, React 19 com React Compiler, TypeScript estrito, Tailwind 4.
- **Directus** é o CMS. O navegador nunca fala com ele: todo acesso passa pelo servidor do Next com o token do usuário de serviço **AMAR App**.
- **Leitura de conteúdo** fica em [`src/lib/content.ts`](src/lib/content.ts): campos explícitos, cache de 2 minutos por consulta e distinção entre "não carregou" e "vazio".
- **Tipos** do schema em [`src/lib/directus.ts`](src/lib/directus.ts), alinhados às coleções reais.

### Coleções usadas

| Coleção | Uso | Permissão do AMAR App |
|---|---|---|
| `amar_categorias`, `amar_servicos` | Catálogo de serviços | leitura (só `published`) |
| `amar_campanhas`, `amar_projetos` | Home e campanhas | leitura (só `published`) |
| `amar_cursos`, `amar_contatos` | Cursos e rede de apoio | leitura |
| `amar_sonhos` | Envio de sonhos (nome, telefone, CPF, áudio) | **somente criação** |
| `directus_files` | Áudio dos sonhos e imagens | criação, leitura de metadados, exclusão só dos próprios arquivos |

O usuário AMAR App **não** tem acesso às coleções do SIGMA (beneficiárias, atendimentos, infratores etc.).

## Rodando localmente

Requisitos: Node 22+, acesso à VPN da Prefeitura (o Directus fica na rede interna).

```bash
cp .env.example .env.local   # preencha DIRECTUS_TOKEN com o token do AMAR App
npm ci
npm run dev                  # http://localhost:3000
```

> ⚠️ O `.env.local` aponta para o Directus de **produção**. Testes de envio (Sonho) gravam dados reais.

## Verificações

```bash
npm run lint           # ESLint sem erros nem avisos
npm run build          # build de produção
npm run typecheck      # TypeScript (rode depois do build)
npm test               # testes unitários (Vitest): validação, limite de envios, helpers de mapa, /api/sonho, /api/assets
npm run test:e2e       # testes no navegador (Playwright) + acessibilidade (axe); rode o build antes
```

Os testes e2e rodam contra o app compilado e um **Directus simulado** (`tests/e2e/mock-directus.mjs`): não tocam o servidor real e não precisam de VPN nem de internet. Eles cobrem o conteúdo das páginas, o fluxo do Sonho (com microfone falso), a segurança do conteúdo vindo do CMS, SEO/PWA e **WCAG 2.1 A/AA em 12 páginas nos 3 temas**.

O mesmo roda no GitHub Actions a cada pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), junto com `npm audit --omit=dev`.

## Deploy

Feito pelo **Coolify** (build pelo `Dockerfile`, Node 22 LTS, usuário não-root, healthcheck em `/api/health`).

Variáveis no Coolify: `NEXT_PUBLIC_DIRECTUS_URL` (ou `DIRECTUS_API_URL`) e `DIRECTUS_TOKEN`. Depois de alterar variáveis, faça **Redeploy**.

## Segurança e privacidade

- Cabeçalhos de segurança e CSP em [`next.config.ts`](next.config.ts).
- `/api/sonho`: exige consentimento, valida CPF e telefone, limita o áudio a 3 MB (só `audio/*`), no máximo 5 envios por hora por IP e campo isca anti-robô.
- `/api/assets`: repassa apenas `image/*` e `video/*` (áudios de sonhos nunca são servidos).
- O aviso de privacidade fica no próprio app ([`src/components/AvisoPrivacidade.tsx`](src/components/AvisoPrivacidade.tsx)), no formulário do Sonho e em *Termos e Privacidade*.
- Telas ainda sem conteúdo real ficam fora do ar pela lista `ROTAS_EM_CONSTRUCAO` em `next.config.ts`.
- Documentos de LGPD (RIPD, política de retenção, resposta a incidentes) em [`docs/lgpd/`](docs/lgpd/), para validação do encarregado e da PGM.
