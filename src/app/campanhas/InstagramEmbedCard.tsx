import InstagramFacade from "@/components/InstagramFacade";
import { instagramEmbedUrl } from "@/lib/instagram";

export function InstagramEmbedCard({ url, titulo }: { url: string; titulo: string }) {
  const embedUrl = instagramEmbedUrl(url);
  if (!embedUrl) return null;

  return (
    <div className="w-full" style={{ backgroundColor: "var(--bg-surface)" }}>
      <InstagramFacade embedUrl={embedUrl} titulo={titulo} />
    </div>
  );
}
