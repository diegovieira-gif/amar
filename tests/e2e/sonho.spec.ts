import { expect, gravacoes, limparGravacoes, test } from "./fixtures";

async function gravarAudio(page: import("@playwright/test").Page) {
  await page.goto("/sonho");
  await page.getByRole("button", { name: "Começar a gravar" }).click();
  await expect(page.getByText("Gravando seu sonho...")).toBeVisible();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Parar Gravação" }).click();
  await expect(page.getByRole("heading", { name: "Quase lá!" })).toBeVisible();
}

test.describe("Sonho", () => {
  test.beforeEach(async () => {
    await limparGravacoes();
  });

  test("fluxo completo: grava, valida, exige consentimento e envia só dígitos", async ({ page }) => {
    await gravarAudio(page);

    const enviar = page.getByRole("button", { name: "Enviar meu Sonho" });
    await page.getByLabel("Nome Completo", { exact: true }).fill("Maria da Silva");
    await page.getByLabel("Telefone", { exact: true }).fill("79991234567");
    await page.getByLabel("CPF", { exact: true }).fill("52998224725");

    // máscaras aplicadas na digitação
    await expect(page.getByLabel("Telefone", { exact: true })).toHaveValue("(79) 99123-4567");
    await expect(page.getByLabel("CPF", { exact: true })).toHaveValue("529.982.247-25");

    // sem consentimento o envio fica bloqueado
    await expect(enviar).toBeDisabled();
    await page.getByLabel(/Li como meus dados serão usados/).check();
    await expect(enviar).toBeEnabled();

    // o aviso de privacidade está no próprio formulário
    await page.getByText("Como usamos seus dados").click();
    await expect(page.getByText("Quem cuida dos seus dados")).toBeVisible();

    await enviar.click();
    await expect(page.getByRole("heading", { name: "Sonho Enviado!" })).toBeVisible();

    const g = await gravacoes();
    expect(g.arquivos).toHaveLength(1);
    expect(g.arquivos[0].bytes).toBeGreaterThan(0);
    expect(g.sonhos).toHaveLength(1);
    expect(g.sonhos[0]).toMatchObject({
      nome: "Maria da Silva",
      telefone: "79991234567",
      cpf: "52998224725",
      audio: g.arquivos[0].id,
    });
  });

  test("CPF inválido mostra erro na tela e não grava nada", async ({ page }) => {
    await gravarAudio(page);
    await page.getByLabel("Nome Completo", { exact: true }).fill("Maria da Silva");
    await page.getByLabel("Telefone", { exact: true }).fill("79991234567");
    await page.getByLabel("CPF", { exact: true }).fill("11111111111");
    await page.getByLabel(/Li como meus dados serão usados/).check();
    await page.getByRole("button", { name: "Enviar meu Sonho" }).click();

    await expect(page.locator("p[role=alert]")).toContainText("CPF");
    const g = await gravacoes();
    expect(g.arquivos).toHaveLength(0);
    expect(g.sonhos).toHaveLength(0);
  });

  test("telefone inválido mostra erro na tela", async ({ page }) => {
    await gravarAudio(page);
    await page.getByLabel("Nome Completo", { exact: true }).fill("Maria da Silva");
    await page.getByLabel("Telefone", { exact: true }).fill("1234");
    await page.getByLabel("CPF", { exact: true }).fill("52998224725");
    await page.getByLabel(/Li como meus dados serão usados/).check();
    await page.getByRole("button", { name: "Enviar meu Sonho" }).click();
    await expect(page.locator("p[role=alert]")).toContainText("telefone");
  });

  test("campo isca existe no formulário mas fica fora da tela e do teclado", async ({ page }) => {
    await gravarAudio(page);
    const isca = page.locator("#sonho-website");
    await expect(isca).toHaveAttribute("tabindex", "-1");
    await expect(isca).not.toBeInViewport();
  });

  test("a gravação para sozinha em 60 segundos", async ({ page }) => {
    await page.clock.install();
    await page.goto("/sonho");
    await page.getByRole("button", { name: "Começar a gravar" }).click();
    await expect(page.getByText("Gravando seu sonho...")).toBeVisible();
    await page.clock.runFor(61_000);
    await expect(page.getByRole("heading", { name: "Quase lá!" })).toBeVisible();
  });
});
