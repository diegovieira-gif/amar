import type { MetadataRoute } from "next";
import { getCategorias, getServicosDaCategoria } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// Gerado a cada pedido (com o cache de conteúdo de 2 min): não depende do Directus durante o build.
export const dynamic = "force-dynamic";

const ROTAS_FIXAS = ["", "/servicos", "/campanhas", "/cursos", "/contatos", "/sonho", "/ouvidoria", "/menu/canais-denuncia-protecao", "/menu/termos-privacidade"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const itens: MetadataRoute.Sitemap = ROTAS_FIXAS.map((rota) => ({ url: `${SITE_URL}${rota}` }));

  const categorias = await getCategorias();
  const porCategoria = await Promise.all(
    categorias.data.map(async (cat) => ({ cat, servicos: (await getServicosDaCategoria(cat.slug)).data })),
  );

  for (const { cat, servicos } of porCategoria) {
    itens.push({ url: `${SITE_URL}/servicos/${cat.slug}` });
    for (const s of servicos) itens.push({ url: `${SITE_URL}/servicos/${cat.slug}/${s.slug}` });
  }
  return itens;
}
