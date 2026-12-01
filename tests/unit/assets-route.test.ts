import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/directus", () => ({
  getDirectusConfig: () => ({ url: "http://directus.test", token: "tok-teste" }),
}));

const { GET } = await import("@/app/api/assets/[id]/route");

const ID = "52c1e7e1-3e47-48d7-be6c-f33b0cad2665";
const chamar = (id: string) =>
  GET(new Request("http://app.test/api/assets/" + id), { params: Promise.resolve({ id }) });

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("GET /api/assets/[id]", () => {
  it("recusa ids que não são UUID sem consultar o Directus", async () => {
    for (const id of ["../users", "123", "abc", ID + "/x", "x; drop table"]) {
      expect((await chamar(id)).status).toBe(404);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("repassa imagens e vídeos com cache e nosniff", async () => {
    fetchMock.mockResolvedValueOnce(new Response("img", { status: 200, headers: { "content-type": "image/png" } }));
    const res = await chamar(ID);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("cache-control")).toContain("max-age=3600");
    expect(fetchMock.mock.calls[0][0]).toBe(`http://directus.test/assets/${ID}`);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer tok-teste");

    fetchMock.mockResolvedValueOnce(new Response("vid", { status: 200, headers: { "content-type": "video/mp4" } }));
    expect((await chamar(ID)).status).toBe(200);
  });

  it("NÃO serve áudio (sonhos) nem outros tipos de arquivo", async () => {
    for (const tipo of ["audio/webm", "application/pdf", "text/html", "application/octet-stream"]) {
      fetchMock.mockResolvedValueOnce(new Response("x", { status: 200, headers: { "content-type": tipo } }));
      expect((await chamar(ID)).status).toBe(404);
    }
  });

  it("devolve 404 quando o Directus nega ou não acha o arquivo", async () => {
    fetchMock.mockResolvedValueOnce(new Response("no", { status: 403, headers: { "content-type": "image/png" } }));
    expect((await chamar(ID)).status).toBe(404);
  });

  it("devolve 502 quando o Directus está inacessível", async () => {
    fetchMock.mockRejectedValueOnce(new Error("ECONNREFUSED"));
    expect((await chamar(ID)).status).toBe(502);
  });
});
