import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { limparLimites } from "@/lib/rate-limit";

vi.mock("@/lib/directus", () => ({
  getDirectusConfig: () => ({ url: "http://directus.test", token: "tok-teste" }),
}));

const { POST } = await import("@/app/api/sonho/route");

let contadorIp = 0;

function formularioValido(): FormData {
  const form = new FormData();
  form.set("file", new Blob(["audio"], { type: "audio/webm" }), "sonho.webm");
  form.set("nome", "Maria da Silva");
  form.set("telefone", "(79) 99123-4567");
  form.set("cpf", "529.982.247-25");
  form.set("consentimento", "sim");
  return form;
}

function requisicao(form: FormData, ip = `200.0.0.${++contadorIp}`) {
  return new Request("http://app.test/api/sonho", {
    method: "POST",
    body: form,
    headers: { "x-forwarded-for": ip },
  });
}

const resposta = (status: number, corpo: unknown = {}) =>
  status === 204 ? new Response(null, { status }) :
  new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json" } });

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  limparLimites();
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("POST /api/sonho — validação", () => {
  it("recusa sem consentimento", async () => {
    const form = formularioValido();
    form.delete("consentimento");
    const res = await POST(requisicao(form));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("recusa CPF inválido e telefone inválido", async () => {
    const cpfRuim = formularioValido();
    cpfRuim.set("cpf", "111.111.111-11");
    expect((await POST(requisicao(cpfRuim))).status).toBe(400);

    const telRuim = formularioValido();
    telRuim.set("telefone", "123");
    expect((await POST(requisicao(telRuim))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("recusa arquivo que não é áudio (415), sem tipo (415) e vazio (400)", async () => {
    const texto = formularioValido();
    texto.set("file", new Blob(["x"], { type: "text/plain" }), "a.txt");
    expect((await POST(requisicao(texto))).status).toBe(415);

    const semTipo = formularioValido();
    semTipo.set("file", new Blob(["x"]), "a.bin");
    expect((await POST(requisicao(semTipo))).status).toBe(415);

    const vazio = formularioValido();
    vazio.set("file", new Blob([], { type: "audio/webm" }), "a.webm");
    expect((await POST(requisicao(vazio))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("recusa áudio maior que 3 MB (413)", async () => {
    const grande = formularioValido();
    grande.set("file", new Blob([new Uint8Array(3 * 1024 * 1024 + 10)], { type: "audio/webm" }), "g.webm");
    expect((await POST(requisicao(grande))).status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("campo isca preenchido finge sucesso e não grava nada", async () => {
    const form = formularioValido();
    form.set("website", "http://spam.example");
    const res = await POST(requisicao(form));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/sonho — gravação", () => {
  it("sobe o áudio e cria o registro só com dígitos no telefone e no CPF", async () => {
    fetchMock
      .mockResolvedValueOnce(resposta(200, { data: { id: "arquivo-1" } }))
      .mockResolvedValueOnce(resposta(200, { data: { id: 1 } }));

    const res = await POST(requisicao(formularioValido()));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });

    const [urlUpload, optsUpload] = fetchMock.mock.calls[0];
    expect(urlUpload).toBe("http://directus.test/files");
    expect(optsUpload.headers.Authorization).toBe("Bearer tok-teste");

    const [urlItem, optsItem] = fetchMock.mock.calls[1];
    expect(urlItem).toBe("http://directus.test/items/amar_sonhos");
    expect(JSON.parse(optsItem.body)).toEqual({
      nome: "Maria da Silva",
      telefone: "79991234567",
      cpf: "52998224725",
      audio: "arquivo-1",
    });
  });

  it("não coloca o nome da pessoa no título do arquivo", async () => {
    fetchMock
      .mockResolvedValueOnce(resposta(200, { data: { id: "arquivo-1" } }))
      .mockResolvedValueOnce(resposta(200, { data: { id: 1 } }));
    await POST(requisicao(formularioValido()));
    const corpoUpload = fetchMock.mock.calls[0][1].body as FormData;
    expect(String(corpoUpload.get("title"))).not.toContain("Maria");
  });

  it("apaga o áudio quando o Directus confirma que o registro falhou", async () => {
    fetchMock
      .mockResolvedValueOnce(resposta(200, { data: { id: "arquivo-1" } }))
      .mockResolvedValueOnce(resposta(403))
      .mockResolvedValueOnce(resposta(204));

    const res = await POST(requisicao(formularioValido()));
    expect(res.status).toBe(500);
    const [urlDelete, optsDelete] = fetchMock.mock.calls[2];
    expect(urlDelete).toBe("http://directus.test/files/arquivo-1");
    expect(optsDelete.method).toBe("DELETE");
  });

  it("NÃO apaga o áudio quando o resultado é ambíguo (timeout ao criar o registro)", async () => {
    fetchMock
      .mockResolvedValueOnce(resposta(200, { data: { id: "arquivo-1" } }))
      .mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"));

    const res = await POST(requisicao(formularioValido()));
    expect(res.status).toBe(500);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("não vaza detalhes do erro ao cliente", async () => {
    fetchMock.mockResolvedValueOnce(resposta(500, { errors: [{ message: "segredo interno" }] }));
    const res = await POST(requisicao(formularioValido()));
    const corpo = JSON.stringify(await res.json());
    expect(corpo).not.toContain("segredo interno");
    expect(corpo).not.toContain("directus.test");
  });
});

describe("POST /api/sonho — limite de envios", () => {
  it("bloqueia o 6º envio do mesmo IP em uma hora (429 com Retry-After)", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(resposta(200, { data: { id: "x" } })));
    const ip = "201.5.5.5";
    for (let i = 0; i < 5; i++) {
      expect((await POST(requisicao(formularioValido(), ip))).status).toBe(200);
    }
    const bloqueada = await POST(requisicao(formularioValido(), ip));
    expect(bloqueada.status).toBe(429);
    expect(Number(bloqueada.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("outro IP não é afetado", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(resposta(200, { data: { id: "x" } })));
    for (let i = 0; i < 5; i++) await POST(requisicao(formularioValido(), "201.5.5.5"));
    expect((await POST(requisicao(formularioValido(), "201.6.6.6"))).status).toBe(200);
  });
});
