import { test as base, expect } from "@playwright/test";

const DIRECTUS = "http://127.0.0.1:8099";

// Os testes não dependem da internet: qualquer requisição que não seja do app ou do Directus simulado é cortada
// (fontes do Google, embeds do Instagram, mapas).
export const test = base.extend({
  page: async ({ page }, usar) => {
    await page.route("**/*", (route) => {
      const { hostname } = new URL(route.request().url());
      if (hostname === "127.0.0.1" || hostname === "localhost") return route.continue();
      return route.abort();
    });
    await usar(page);
  },
});

export { expect };

export async function gravacoes(): Promise<{ arquivos: { id: string; bytes: number; tipo: string }[]; sonhos: Record<string, unknown>[] }> {
  const res = await fetch(`${DIRECTUS}/__gravacoes`);
  return (await res.json()).data;
}

export async function limparGravacoes() {
  await fetch(`${DIRECTUS}/__reset`);
}
