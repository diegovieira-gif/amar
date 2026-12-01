// Limitador de requisições em memória (janela deslizante), suficiente para uma única instância do app.
// Se o app passar a rodar em várias réplicas, trocar por um contador compartilhado (ex.: Redis).

type Janela = { marcas: number[] };

const janelas = new Map<string, Janela>();
const MAX_CHAVES = 10_000;

export type ResultadoLimite = { permitido: boolean; restantes: number; tentarEmSegundos: number };

export function verificarLimite(chave: string, limite: number, janelaMs: number, agora = Date.now()): ResultadoLimite {
  const inicio = agora - janelaMs;
  const janela = janelas.get(chave) ?? { marcas: [] };
  janela.marcas = janela.marcas.filter((t) => t > inicio);

  if (janela.marcas.length >= limite) {
    janelas.set(chave, janela);
    const tentarEm = Math.ceil((janela.marcas[0] + janelaMs - agora) / 1000);
    return { permitido: false, restantes: 0, tentarEmSegundos: Math.max(tentarEm, 1) };
  }

  janela.marcas.push(agora);
  janelas.set(chave, janela);

  // Evita crescimento sem fim: descarta as chaves mais antigas quando passa do teto.
  if (janelas.size > MAX_CHAVES) {
    for (const k of janelas.keys()) {
      janelas.delete(k);
      if (janelas.size <= MAX_CHAVES * 0.9) break;
    }
  }

  return { permitido: true, restantes: limite - janela.marcas.length, tentarEmSegundos: 0 };
}

/** IP do cliente a partir dos cabeçalhos do proxy (primeiro valor de X-Forwarded-For). */
export function ipDoCliente(headers: Headers): string {
  const encaminhado = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return encaminhado || headers.get("x-real-ip") || "desconhecido";
}

/** Só para testes. */
export function limparLimites() {
  janelas.clear();
}
