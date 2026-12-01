import { beforeEach, describe, expect, it } from "vitest";
import { ipDoCliente, limparLimites, verificarLimite } from "@/lib/rate-limit";

beforeEach(() => limparLimites());

describe("verificarLimite", () => {
  it("permite até o limite e bloqueia a próxima", () => {
    for (let i = 0; i < 3; i++) expect(verificarLimite("a", 3, 1000, 100 + i).permitido).toBe(true);
    const bloqueada = verificarLimite("a", 3, 1000, 110);
    expect(bloqueada.permitido).toBe(false);
    expect(bloqueada.tentarEmSegundos).toBeGreaterThanOrEqual(1);
  });

  it("libera de novo quando a janela passa", () => {
    verificarLimite("a", 1, 1000, 0);
    expect(verificarLimite("a", 1, 1000, 500).permitido).toBe(false);
    expect(verificarLimite("a", 1, 1000, 1001).permitido).toBe(true);
  });

  it("conta cada chave separadamente", () => {
    verificarLimite("a", 1, 1000, 0);
    expect(verificarLimite("b", 1, 1000, 1).permitido).toBe(true);
  });

  it("informa quantas tentativas restam", () => {
    expect(verificarLimite("a", 3, 1000, 0).restantes).toBe(2);
    expect(verificarLimite("a", 3, 1000, 1).restantes).toBe(1);
  });
});

describe("ipDoCliente", () => {
  it("usa o primeiro IP de X-Forwarded-For", () => {
    expect(ipDoCliente(new Headers({ "x-forwarded-for": "200.1.1.1, 10.0.0.1" }))).toBe("200.1.1.1");
  });
  it("cai para X-Real-IP e depois para 'desconhecido'", () => {
    expect(ipDoCliente(new Headers({ "x-real-ip": "200.2.2.2" }))).toBe("200.2.2.2");
    expect(ipDoCliente(new Headers())).toBe("desconhecido");
  });
});
