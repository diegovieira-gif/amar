import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

// WCAG 2.1 A e AA em cada tema do app. A meta é zero violações.
const PAGINAS = [
  "/",
  "/servicos",
  "/servicos/cram",
  "/servicos/cram/atendimento-psicologico",
  "/campanhas",
  "/cursos",
  "/contatos",
  "/sonho",
  "/menu",
  "/menu/termos-privacidade",
  "/menu/canais-denuncia-protecao",
  "/nao-existe",
];

const TEMAS = ["pink", "light", "dark"] as const;

for (const tema of TEMAS) {
  test.describe(`acessibilidade — tema ${tema}`, () => {
    test.beforeEach(async ({ context }) => {
      await context.addInitScript((t) => localStorage.setItem("amar_theme", t), tema);
    });

    for (const caminho of PAGINAS) {
      test(`${caminho}`, async ({ page }) => {
        await page.goto(caminho);
        await page.waitForLoadState("networkidle");
        await expect(page.locator("html")).toHaveAttribute("data-theme", tema);

        const resultado = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();

        const resumo = resultado.violations.map(
          (v) => `${v.id} (${v.impact}) — ${v.nodes.length} elemento(s): ${v.nodes[0]?.target.join(" ")}`,
        );
        expect(resumo, resumo.join("\n")).toEqual([]);
      });
    }
  });
}
