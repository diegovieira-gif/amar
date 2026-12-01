// Helpers para links e embeds de mapa vindos do CMS. Só hosts do Google são aceitos.

export const MAP_HOSTS = ["maps.app.goo.gl", "goo.gl", "google.com", "www.google.com", "maps.google.com"];

export function parseMapUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return MAP_HOSTS.includes(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

/** Extrai só o src de um <iframe> do Google Maps; o HTML em si nunca é renderizado. */
export function extractMapEmbedSrc(html: string): string | null {
  const match = html.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  if (!match) return null;
  const url = parseMapUrl(match[1]);
  if (!url || url.protocol !== "https:" || !url.pathname.startsWith("/maps")) return null;
  return url.toString();
}

/** Aceita apenas links http(s); descarta javascript:, data: etc. */
export function linkSeguro(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
