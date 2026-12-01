// Verificação de saúde do container (usada pelo HEALTHCHECK do Docker).
// Não consulta o Directus: o app continua no ar (com mensagens amigáveis) mesmo se o CMS cair.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok" });
}
