import "server-only";
import { unstable_cache } from "next/cache";
import { readItems } from "@directus/sdk";
import {
  getDirectus,
  type AmarCampanha,
  type AmarCategoria,
  type AmarContato,
  type AmarCurso,
  type AmarProjeto,
  type AmarServico,
} from "./directus";

// Camada única de leitura do conteúdo do Directus.
// - Campos explícitos (nada de "*"), alinhados ao schema real.
// - Cache de 2 minutos por consulta: o conteúdo muda pouco e o site não depende do Directus a cada visita.
// - Erros não são cacheados: a próxima visita tenta de novo.

const REVALIDATE_SECONDS = 120;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Resultado que distingue "não carregou" de "carregou vazio", para a página mostrar a mensagem certa. */
export type Resultado<T> = { ok: true; data: T } | { ok: false; data: T };

async function seguro<T>(rotulo: string, vazio: T, fn: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    console.error(`[directus] falha ao buscar ${rotulo}:`, error instanceof Error ? error.message : error);
    return { ok: false, data: vazio };
  }
}

export function slugValido(slug: string): boolean {
  return SLUG_RE.test(slug);
}

const CATEGORIA_FIELDS = ["id", "nome", "slug", "icone", "cor_hex", "ordem", "status"] as const;
const SERVICO_FIELDS = [
  "id",
  "titulo",
  "slug",
  "descricao_curta",
  "documentos_necessarios",
  "horario_atendimento",
  "link_externo_acao",
  "status",
  "categoria_id",
  "sobre",
  "endereco_mapa",
] as const;

const buscarCategorias = unstable_cache(
  async () =>
    (await getDirectus().request(
      readItems("amar_categorias", {
        fields: [...CATEGORIA_FIELDS],
        filter: { status: { _eq: "published" } },
        sort: ["ordem"],
        limit: -1,
      }),
    )) as AmarCategoria[],
  ["amar_categorias"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_categorias"] },
);

const buscarServicosDaCategoria = unstable_cache(
  async (categoriaSlug: string) =>
    (await getDirectus().request(
      readItems("amar_servicos", {
        fields: [...SERVICO_FIELDS],
        filter: { status: { _eq: "published" }, categoria_id: { slug: { _eq: categoriaSlug } } },
        sort: ["titulo"],
        limit: -1,
      }),
    )) as AmarServico[],
  ["amar_servicos_categoria"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_servicos"] },
);

const buscarServico = unstable_cache(
  async (categoriaSlug: string, servicoSlug: string) => {
    const itens = (await getDirectus().request(
      readItems("amar_servicos", {
        fields: [...SERVICO_FIELDS],
        filter: {
          status: { _eq: "published" },
          slug: { _eq: servicoSlug },
          categoria_id: { slug: { _eq: categoriaSlug } },
        },
        limit: 1,
      }),
    )) as AmarServico[];
    return itens[0] ?? null;
  },
  ["amar_servico"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_servicos"] },
);

const buscarCampanhas = unstable_cache(
  async () =>
    (await getDirectus().request(
      readItems("amar_campanhas", {
        fields: ["id", "titulo", "status", "url_instagram", "date_created"],
        filter: { status: { _eq: "published" } },
        sort: ["-date_created"],
        limit: 50,
      }),
    )) as AmarCampanha[],
  ["amar_campanhas"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_campanhas"] },
);

const buscarProjetos = unstable_cache(
  async () =>
    (await getDirectus().request(
      readItems("amar_projetos", {
        fields: [
          "id",
          "status",
          "ordem",
          "titulo",
          "descricao",
          "link_destino",
          "tipo_link",
          "link_imagem",
          { imagem_capa: ["id", "type", "width", "height"] },
        ],
        filter: { status: { _eq: "published" } },
        sort: ["ordem"],
        limit: 50,
      }),
    )) as AmarProjeto[],
  ["amar_projetos"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_projetos"] },
);

const buscarCursos = unstable_cache(
  async () =>
    (await getDirectus().request(
      readItems("amar_cursos", {
        fields: ["id", "titulo", "descricao", "data", "horario", "local", "vagas", "status_curso", "requisitos", "link"],
        sort: ["-id"],
        limit: 100,
      }),
    )) as AmarCurso[],
  ["amar_cursos"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_cursos"] },
);

const buscarContatos = unstable_cache(
  async () =>
    (await getDirectus().request(
      readItems("amar_contatos", {
        fields: ["id", "nome", "descricao", "telefone", "endereco"],
        sort: ["-id"],
        limit: 100,
      }),
    )) as AmarContato[],
  ["amar_contatos"],
  { revalidate: REVALIDATE_SECONDS, tags: ["amar_contatos"] },
);

export function getCategorias() {
  return seguro("categorias", [] as AmarCategoria[], buscarCategorias);
}

export async function getCategoria(slug: string) {
  if (!slugValido(slug)) return { ok: true, data: null } as Resultado<AmarCategoria | null>;
  const res = await getCategorias();
  return { ok: res.ok, data: res.data.find((c) => c.slug === slug) ?? null } as Resultado<AmarCategoria | null>;
}

export function getServicosDaCategoria(categoriaSlug: string) {
  if (!slugValido(categoriaSlug)) return Promise.resolve({ ok: true, data: [] } as Resultado<AmarServico[]>);
  return seguro("serviços da categoria", [] as AmarServico[], () => buscarServicosDaCategoria(categoriaSlug));
}

export function getServico(categoriaSlug: string, servicoSlug: string) {
  if (!slugValido(categoriaSlug) || !slugValido(servicoSlug)) {
    return Promise.resolve({ ok: true, data: null } as Resultado<AmarServico | null>);
  }
  return seguro("serviço", null as AmarServico | null, () => buscarServico(categoriaSlug, servicoSlug));
}

export function getCampanhas() {
  return seguro("campanhas", [] as AmarCampanha[], buscarCampanhas);
}

export function getProjetos() {
  return seguro("projetos", [] as AmarProjeto[], buscarProjetos);
}

export function getCursos() {
  return seguro("cursos", [] as AmarCurso[], buscarCursos);
}

export function getContatos() {
  return seguro("contatos", [] as AmarContato[], buscarContatos);
}
