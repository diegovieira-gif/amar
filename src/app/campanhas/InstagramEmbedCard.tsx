interface Props {
  url: string;
}

// Só aceita publicações do Instagram; qualquer outro endereço vindo do CMS é ignorado.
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

export function InstagramEmbedCard({ url }: Props) {
  const embedUrl = instagramEmbedUrl(url);
  if (!embedUrl) return null;

  return (
    <div className="w-full flex justify-center bg-gray-50/5 p-2" style={{ backgroundColor: 'var(--bg-surface)' }}>
      <iframe
        src={embedUrl}
        className="w-full max-w-md h-[400px] border-none rounded-lg"
        allowTransparency={true}
        allow="encrypted-media"
        loading="lazy"
        title="Instagram Embed"
      ></iframe>
    </div>
  );
}
