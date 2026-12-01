import { getDirectusConfig } from "@/lib/directus";

// Entrega imagens e vídeos do Directus pelo próprio domínio do app.
// Assim o navegador não precisa alcançar o Directus (rede interna) nem conhecer seu endereço.
// Só repassa image/* e video/*: áudios (ex.: sonhos) e outros arquivos são recusados.

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TIPOS_PERMITIDOS = /^(image|video)\//;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return new Response("Not found", { status: 404 });
  }

  const { url, token } = getDirectusConfig();
  let upstream: Response;
  try {
    upstream = await fetch(`${url}/assets/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
      next: { revalidate: 3600 },
    });
  } catch {
    return new Response("Bad gateway", { status: 502 });
  }

  const tipo = upstream.headers.get("content-type") || "";
  if (!upstream.ok || !TIPOS_PERMITIDOS.test(tipo)) {
    await upstream.body?.cancel().catch(() => {});
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": tipo,
    "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    "X-Content-Type-Options": "nosniff",
  });
  const tamanho = upstream.headers.get("content-length");
  if (tamanho) headers.set("Content-Length", tamanho);

  return new Response(upstream.body, { status: 200, headers });
}
