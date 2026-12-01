/** Só aceita publicações do Instagram; qualquer outro endereço vindo do CMS é ignorado. */
export function instagramEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !["www.instagram.com", "instagram.com"].includes(u.hostname)) return null;
    const path = u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/`;
    return `https://www.instagram.com${path}embed/`;
  } catch {
    return null;
  }
}
