import { expect, test } from "./fixtures";

test.describe("Conteúdo do Directus", () => {
  test("home mostra campanhas, projetos e categorias", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Bem-vinda ao AMAR" })).toBeVisible();
    await expect(page.getByText("Sala Lilás")).toBeVisible();
    await expect(page.getByText("Ei, mulher, não se cale!").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /CRAM/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Orientações Jurídicas/ })).toBeVisible();
  });

  test("categoria lista só os serviços dela e abre o detalhe", async ({ page }) => {
    await page.goto("/servicos");
    await page.getByRole("link", { name: /CRAM/ }).click();
    await expect(page).toHaveURL(/\/servicos\/cram$/);
    await expect(page.getByText("Atendimento Psicológico")).toBeVisible();
    await expect(page.getByText("Orientação Jurídica")).toBeVisible();
    await expect(page.getByText("Defensoria")).toHaveCount(0);

    await page.getByRole("link", { name: /Atendimento Psicológico/ }).click();
    await expect(page.getByRole("heading", { name: "Atendimento Psicológico" })).toBeVisible();
    await expect(page.getByText("Seg a sex, 8h às 17h")).toBeVisible();
  });

  test("busca filtra os serviços da categoria", async ({ page }) => {
    await page.goto("/servicos/cram");
    await page.getByRole("searchbox").or(page.getByPlaceholder(/buscar|pesquisar/i)).first().fill("jurídica");
    await expect(page.getByText("Orientação Jurídica")).toBeVisible();
    await expect(page.getByText("Atendimento Psicológico")).toHaveCount(0);
  });

  test("cursos e contatos carregam; emergências nacionais ficam fixas", async ({ page }) => {
    await page.goto("/cursos");
    await expect(page.getByText("Oficina de Empreendedorismo")).toBeVisible();
    await page.goto("/contatos");
    await expect(page.getByText("Central de Atendimento à Mulher")).toBeVisible();
    await expect(page.getByText("CRAM Aracaju")).toBeVisible();
  });
});

test.describe("Segurança do conteúdo vindo do CMS", () => {
  test("detalhe do serviço: embed do mapa vira só o iframe do Google, sem executar script do campo", async ({ page }) => {
    await page.goto("/servicos/cram/atendimento-psicologico");
    const mapa = page.locator("iframe[title='Mapa']");
    await expect(mapa).toHaveCount(1);
    await expect(mapa).toHaveAttribute("src", /^https:\/\/www\.google\.com\/maps\/embed/);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    expect(await page.locator("main script").count()).toBe(0);
  });

  test("link de ação com javascript: não vira botão", async ({ page }) => {
    await page.goto("/servicos/cram/orientacao-juridica");
    await expect(page.getByRole("heading", { name: "Orientação Jurídica" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Continuar" })).toHaveCount(0);
    await expect(page.getByText("Rua das Flores, 100 - Centro")).toBeVisible();
  });

  test("link http(s) de ação aparece com rel seguro", async ({ page }) => {
    await page.goto("/servicos/cram/atendimento-psicologico");
    const link = page.getByRole("link", { name: "Continuar" });
    await expect(link).toHaveAttribute("href", "https://exemplo.gov.br/agendar");
    await expect(link).toHaveAttribute("rel", /noopener/);
  });

  test("Instagram só carrega depois do toque e só para URLs do Instagram", async ({ page }) => {
    await page.goto("/campanhas");
    // nada de terceiros antes do consentimento por toque
    await expect(page.locator("iframe")).toHaveCount(0);
    // a campanha com URL maliciosa não ganha botão; só a legítima
    await expect(page.getByRole("button", { name: "Ver publicação" })).toHaveCount(1);

    await page.getByRole("button", { name: "Ver publicação" }).click();
    await expect(page.locator("iframe[src^='https://www.instagram.com/p/ABC123/embed']")).toHaveCount(1);
    await expect(page.locator("iframe[src*='evil.example.com']")).toHaveCount(0);
  });

  test("slug estranho na URL não quebra a página (404 amigável)", async ({ page }) => {
    for (const slug of ["x%26limit%3D-1", "..%2F..%2Fetc", "%23"]) {
      await page.goto(`/servicos/cram/${slug}`);
      await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
    }
  });
});

test.describe("Estrutura comum (layout)", () => {
  test("barra superior e navegação inferior aparecem uma vez em cada página, inclusive 404", async ({ page }) => {
    for (const caminho of ["/", "/servicos", "/servicos/cram", "/servicos/cram/atendimento-psicologico", "/campanhas", "/cursos", "/contatos", "/sonho", "/ouvidoria", "/menu", "/nao-existe"]) {
      await page.goto(caminho);
      await expect(page.locator("header"), caminho).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: "Navegação principal" }), caminho).toHaveCount(1);
      await expect(page.locator("main"), caminho).toHaveCount(1);
    }
  });

  test("item atual da navegação fica marcado com aria-current", async ({ page }) => {
    await page.goto("/cursos");
    await expect(page.getByRole("link", { name: "Cursos" }).and(page.locator("[aria-current=page]"))).toHaveCount(1);
  });
});

test.describe("SEO e PWA", () => {
  test("título por página, com o nome do serviço", async ({ page }) => {
    await page.goto("/servicos");
    await expect(page).toHaveTitle("Serviços | AMAR");
    await page.goto("/servicos/cram/atendimento-psicologico");
    await expect(page).toHaveTitle("Atendimento Psicológico | AMAR");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Suporte emocional/);
    await page.goto("/sonho");
    await expect(page).toHaveTitle("Qual é o seu sonho? | AMAR");
  });

  test("manifest único e sem nome de gestão", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    const m = await res.json();
    expect(m.name).toBe("AMAR");
    expect(m.icons.length).toBeGreaterThan(0);
  });

  test("robots bloqueia /api e aponta o sitemap; sitemap lista serviços", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain("sitemap.xml");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/servicos/cram/atendimento-psicologico");
    expect(sitemap).toContain("/servicos/orientacoes-juridicas");
    expect(sitemap).not.toContain("/api/");
  });
});

test.describe("Rotas e cabeçalhos", () => {
  test("telas em construção redirecionam para a home; /novidades vai para /campanhas", async ({ page }) => {
    await page.goto("/menu/sobre");
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/novidades");
    await expect(page).toHaveURL(/\/campanhas$/);
  });

  test("página inexistente mostra 404 do app", async ({ page }) => {
    const res = await page.goto("/nao-existe");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  });

  test("cabeçalhos de segurança presentes", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("default-src 'self'");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("SAMEORIGIN");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("api: health ok, chat removida, assets recusa id inválido", async ({ request }) => {
    expect((await request.get("/api/health")).status()).toBe(200);
    expect((await request.get("/api/chat")).status()).toBe(404);
    expect((await request.get("/api/assets/nao-e-uuid")).status()).toBe(404);
  });
});
