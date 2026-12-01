import "server-only";
import { createDirectus, rest, staticToken } from "@directus/sdk";

// Tipos alinhados ao schema real do Directus (coleções amar_*).
// O token do app (usuário "AMAR App") só tem leitura nessas coleções e criação em amar_sonhos/directus_files.

export interface AmarCategoria {
  id: string;
  nome: string;
  slug: string;
  icone: string | null;
  cor_hex: string | null;
  ordem: number | null;
  status: string;
}

export interface AmarServico {
  id: string;
  titulo: string;
  slug: string;
  descricao_curta: string | null;
  documentos_necessarios: string | null;
  horario_atendimento: string | null;
  link_externo_acao: string | null;
  status: string;
  categoria_id: string | AmarCategoria | null;
  sobre: string | null;
  endereco_mapa: string | null;
}

export interface AmarCampanha {
  id: string;
  titulo: string;
  status: string | null;
  url_instagram: string | null;
  date_created: string | null;
}

export interface DirectusArquivo {
  id: string;
  type: string | null;
  filename_download?: string | null;
  title?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface AmarProjeto {
  id: number;
  status: string;
  ordem: number | null;
  titulo: string;
  descricao: string | null;
  imagem_capa: string | DirectusArquivo | null;
  link_destino: string | null;
  tipo_link: string | null;
  link_imagem: string | null;
}

export interface AmarCurso {
  id: number;
  titulo: string | null;
  descricao: string | null;
  data: string | null;
  horario: string | null;
  local: string | null;
  vagas: number | null;
  status_curso: string | null;
  requisitos: string | null;
  link: string | null;
}

export interface AmarContato {
  id: number;
  nome: string;
  descricao: string | null;
  telefone: string | null;
  endereco: string | null;
}

export interface AmarSonho {
  id: number;
  nome: string | null;
  telefone: string | null;
  cpf: string | null;
  audio: string | null;
  date_created: string | null;
}

export interface Schema {
  amar_categorias: AmarCategoria[];
  amar_servicos: AmarServico[];
  amar_campanhas: AmarCampanha[];
  amar_projetos: AmarProjeto[];
  amar_cursos: AmarCurso[];
  amar_contatos: AmarContato[];
  amar_sonhos: AmarSonho[];
  directus_files: DirectusArquivo[];
}

/** Lê e valida a configuração do Directus. Falha com mensagem clara se faltar variável. */
export function getDirectusConfig(): { url: string; token: string } {
  const url = process.env.DIRECTUS_API_URL || process.env.NEXT_PUBLIC_DIRECTUS_URL;
  const token = process.env.DIRECTUS_TOKEN;
  if (!url || !token) {
    throw new Error("Configuração do Directus ausente: defina NEXT_PUBLIC_DIRECTUS_URL e DIRECTUS_TOKEN.");
  }
  return { url: url.replace(/\/+$/, ""), token };
}

const TIMEOUT_MS = 8000;

let client: ReturnType<typeof criarCliente> | null = null;

function criarCliente() {
  const { url, token } = getDirectusConfig();
  return createDirectus<Schema>(url, {
    globals: {
      // Toda chamada ao Directus tem timeout, para uma lentidão do CMS não travar a página.
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(TIMEOUT_MS) }),
    },
  })
    .with(rest())
    .with(staticToken(token));
}

/** Cliente do Directus, criado sob demanda (não quebra o build quando as variáveis não existem). */
export function getDirectus() {
  client ??= criarCliente();
  return client;
}
