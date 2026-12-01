// Directus simulado para os testes e2e: devolve conteúdo fixo e registra o que o app grava.
// Uso: node tests/e2e/mock-directus.mjs [porta]   (porta padrão 8099)
import http from "node:http";

const PORT = Number(process.argv[2] || process.env.MOCK_DIRECTUS_PORT || 8099);
const TOKEN = "token-de-teste";

const categorias = [
  { id: "c1", nome: "CRAM", slug: "cram", icone: "female", cor_hex: null, ordem: 1, status: "published" },
  { id: "c2", nome: "Orientações Jurídicas", slug: "orientacoes-juridicas", icone: "balance", cor_hex: null, ordem: 2, status: "published" },
];

const servicos = [
  {
    id: "s1", titulo: "Atendimento Psicológico", slug: "atendimento-psicologico", status: "published", categoria_id: "c1",
    descricao_curta: "Suporte emocional especializado.", sobre: "Atendimento com psicólogas da rede.",
    documentos_necessarios: "Documento com foto.", horario_atendimento: "Seg a sex, 8h às 17h",
    link_externo_acao: "https://exemplo.gov.br/agendar",
    endereco_mapa: '<iframe src="https://www.google.com/maps/embed?pb=!1m18" width="600"></iframe><script>window.__xss=1</script>',
  },
  {
    id: "s2", titulo: "Orientação Jurídica", slug: "orientacao-juridica", status: "published", categoria_id: "c1",
    descricao_curta: "Informações sobre direitos.", sobre: null, documentos_necessarios: null, horario_atendimento: null,
    link_externo_acao: "javascript:alert(1)", endereco_mapa: "Rua das Flores, 100 - Centro",
  },
  {
    id: "s3", titulo: "Defensoria", slug: "defensoria", status: "published", categoria_id: "c2",
    descricao_curta: "Apoio da Defensoria Pública.", sobre: null, documentos_necessarios: null, horario_atendimento: null,
    link_externo_acao: null, endereco_mapa: null,
  },
];

const campanhas = [
  { id: "k1", titulo: "Sala Lilás", status: "published", url_instagram: "https://www.instagram.com/p/ABC123/", date_created: "2026-01-01T10:00:00" },
  { id: "k2", titulo: "Link malicioso", status: "published", url_instagram: "https://evil.example.com/p/x/", date_created: "2026-01-02T10:00:00" },
];

const projetos = [
  { id: 1, status: "published", ordem: 1, titulo: "Ei, mulher, não se cale!", descricao: "Projeto de conscientização.", imagem_capa: null, link_destino: null, tipo_link: null, link_imagem: null },
];

const cursos = [
  { id: 1, titulo: "Oficina de Empreendedorismo", descricao: "Curso gratuito.", data: "2026-03-10", horario: "14h", local: "CRAM", vagas: 20, status_curso: "aberto", requisitos: null, link: "https://exemplo.gov.br/inscricao" },
];

const contatos = [{ id: 1, nome: "CRAM Aracaju", descricao: "Centro de Referência", telefone: "(79) 3000-0000", endereco: "Centro, Aracaju" }];

// Registro do que o app gravou (consultado pelos testes em /__gravacoes)
const gravacoes = { arquivos: [], sonhos: [] };

function dados(res, data, status = 200) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify({ data }));
}

function lerCorpo(req) {
  return new Promise((resolve) => {
    const partes = [];
    req.on("data", (c) => partes.push(c));
    req.on("end", () => resolve(Buffer.concat(partes)));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === "/server/health") return dados(res, { status: "ok" });
  if (url.pathname === "/__gravacoes") return dados(res, gravacoes);
  if (url.pathname === "/__reset") {
    gravacoes.arquivos = [];
    gravacoes.sonhos = [];
    return dados(res, "ok");
  }

  if (req.headers.authorization !== `Bearer ${TOKEN}`) {
    res.writeHead(401, { "content-type": "application/json" });
    return res.end(JSON.stringify({ errors: [{ message: "Invalid user credentials." }] }));
  }

  if (req.method === "GET" && url.pathname === "/items/amar_categorias") return dados(res, categorias);

  if (req.method === "GET" && url.pathname === "/items/amar_servicos") {
    // O SDK do Directus manda o filtro como JSON em ?filter=
    let filtro = {};
    try {
      filtro = JSON.parse(url.searchParams.get("filter") || "{}");
    } catch {
      filtro = {};
    }
    let lista = servicos;
    const cat = filtro.categoria_id?.slug?._eq;
    const slug = filtro.slug?._eq;
    if (cat) {
      const idCat = categorias.find((c) => c.slug === cat)?.id;
      lista = lista.filter((s) => s.categoria_id === idCat);
    }
    if (slug) lista = lista.filter((s) => s.slug === slug);
    return dados(res, lista);
  }

  if (req.method === "GET" && url.pathname === "/items/amar_campanhas") return dados(res, campanhas);
  if (req.method === "GET" && url.pathname === "/items/amar_projetos") return dados(res, projetos);
  if (req.method === "GET" && url.pathname === "/items/amar_cursos") return dados(res, cursos);
  if (req.method === "GET" && url.pathname === "/items/amar_contatos") return dados(res, contatos);

  if (req.method === "POST" && url.pathname === "/files") {
    const corpo = await lerCorpo(req);
    const id = `00000000-0000-4000-8000-${String(gravacoes.arquivos.length + 1).padStart(12, "0")}`;
    gravacoes.arquivos.push({ id, bytes: corpo.length, tipo: req.headers["content-type"]?.split(";")[0] });
    return dados(res, { id });
  }

  if (req.method === "POST" && url.pathname === "/items/amar_sonhos") {
    const corpo = JSON.parse((await lerCorpo(req)).toString() || "{}");
    gravacoes.sonhos.push(corpo);
    return dados(res, { id: gravacoes.sonhos.length });
  }

  if (req.method === "DELETE" && url.pathname.startsWith("/files/")) {
    gravacoes.arquivos = gravacoes.arquivos.filter((a) => a.id !== url.pathname.split("/").pop());
    res.writeHead(204);
    return res.end();
  }

  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ errors: [{ message: "Not found" }] }));
});

server.listen(PORT, "127.0.0.1", () => console.log(`Directus simulado em http://127.0.0.1:${PORT}`));
