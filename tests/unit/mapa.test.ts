import { describe, expect, it } from "vitest";
import { extractMapEmbedSrc, linkSeguro, parseMapUrl } from "@/lib/mapa";
import { instagramEmbedUrl } from "@/lib/instagram";

describe("parseMapUrl", () => {
  it("aceita hosts do Google", () => {
    expect(parseMapUrl("https://maps.app.goo.gl/abc123")?.hostname).toBe("maps.app.goo.gl");
    expect(parseMapUrl("https://www.google.com/maps/place/X")?.hostname).toBe("www.google.com");
  });

  it("recusa outros hosts, hosts parecidos e protocolos perigosos", () => {
    expect(parseMapUrl("https://evil.example.com/maps")).toBeNull();
    expect(parseMapUrl("https://google.com.evil.com/maps")).toBeNull();
    expect(parseMapUrl("http://192.168.0.118:8055/")).toBeNull();
    expect(parseMapUrl("javascript:alert(1)")).toBeNull();
    expect(parseMapUrl("não é url")).toBeNull();
  });
});

describe("extractMapEmbedSrc", () => {
  const embed = "https://www.google.com/maps/embed?pb=!1m18!1m12";

  it("extrai o src de um iframe do Google Maps", () => {
    expect(extractMapEmbedSrc(`<iframe src="${embed}" width="600"></iframe>`)).toBe(embed);
  });

  it("recusa iframe de outro site, caminho que não é /maps e http", () => {
    expect(extractMapEmbedSrc('<iframe src="https://evil.com/maps/embed"></iframe>')).toBeNull();
    expect(extractMapEmbedSrc('<iframe src="https://www.google.com/search?q=x"></iframe>')).toBeNull();
    expect(extractMapEmbedSrc('<iframe src="http://www.google.com/maps/embed"></iframe>')).toBeNull();
  });

  it("nunca devolve HTML ou script", () => {
    expect(extractMapEmbedSrc('<iframe src="x"><script>alert(1)</script></iframe>')).toBeNull();
    expect(extractMapEmbedSrc("<script>alert(1)</script>")).toBeNull();
  });
});

describe("linkSeguro", () => {
  it("aceita http(s) e recusa o resto", () => {
    expect(linkSeguro("https://exemplo.com/a")).toBe("https://exemplo.com/a");
    expect(linkSeguro("javascript:alert(1)")).toBeNull();
    expect(linkSeguro("data:text/html,<b>")).toBeNull();
    expect(linkSeguro(null)).toBeNull();
    expect(linkSeguro("")).toBeNull();
  });
});

describe("instagramEmbedUrl", () => {
  it("monta a URL de embed só para o Instagram", () => {
    expect(instagramEmbedUrl("https://www.instagram.com/p/ABC/")).toBe("https://www.instagram.com/p/ABC/embed/");
    expect(instagramEmbedUrl("https://instagram.com/p/ABC")).toBe("https://www.instagram.com/p/ABC/embed/");
  });

  it("recusa outros hosts, http e valores vazios", () => {
    expect(instagramEmbedUrl("https://evil.com/p/ABC/")).toBeNull();
    expect(instagramEmbedUrl("https://instagram.com.evil.com/p/ABC/")).toBeNull();
    expect(instagramEmbedUrl("http://www.instagram.com/p/ABC/")).toBeNull();
    expect(instagramEmbedUrl(null)).toBeNull();
  });
});
