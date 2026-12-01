import { describe, expect, it } from "vitest";
import { cpfValido, formatarCpf, formatarTelefone, somenteDigitos, telefoneValido } from "@/lib/validacao";

describe("cpfValido", () => {
  it("aceita CPFs válidos, com ou sem máscara", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("52998224725")).toBe(true);
    expect(cpfValido("111.444.777-35")).toBe(true);
  });

  it("recusa dígito verificador errado", () => {
    expect(cpfValido("529.982.247-24")).toBe(false);
    expect(cpfValido("111.444.777-36")).toBe(false);
  });

  it("recusa sequências repetidas, tamanho errado e texto", () => {
    expect(cpfValido("111.111.111-11")).toBe(false);
    expect(cpfValido("00000000000")).toBe(false);
    expect(cpfValido("1234567890")).toBe(false);
    expect(cpfValido("")).toBe(false);
    expect(cpfValido("abc.def.ghi-jk")).toBe(false);
  });
});

describe("telefoneValido", () => {
  it("aceita celular com DDD (11 dígitos) e fixo (10)", () => {
    expect(telefoneValido("(79) 99123-4567")).toBe(true);
    expect(telefoneValido("79991234567")).toBe(true);
    expect(telefoneValido("(79) 3212-3456")).toBe(true);
  });

  it("recusa número sem DDD, DDD inválido e celular sem o 9", () => {
    expect(telefoneValido("99123-4567")).toBe(false);
    expect(telefoneValido("(00) 99123-4567")).toBe(false);
    expect(telefoneValido("(79) 89123-4567")).toBe(false);
    expect(telefoneValido("123")).toBe(false);
    expect(telefoneValido("")).toBe(false);
  });
});

describe("formatação", () => {
  it("monta a máscara do CPF aos poucos", () => {
    expect(formatarCpf("5")).toBe("5");
    expect(formatarCpf("52998")).toBe("529.98");
    expect(formatarCpf("529982247")).toBe("529.982.247");
    expect(formatarCpf("52998224725")).toBe("529.982.247-25");
    expect(formatarCpf("529982247259999")).toBe("529.982.247-25");
  });

  it("monta a máscara do telefone aos poucos", () => {
    expect(formatarTelefone("7")).toBe("7");
    expect(formatarTelefone("799")).toBe("(79) 9");
    expect(formatarTelefone("7932123456")).toBe("(79) 3212-3456");
    expect(formatarTelefone("79991234567")).toBe("(79) 99123-4567");
  });

  it("somenteDigitos remove tudo que não é número", () => {
    expect(somenteDigitos("(79) 99123-4567")).toBe("79991234567");
  });
});
