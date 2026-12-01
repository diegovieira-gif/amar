// Validações de dados pessoais usadas pelo formulário do Sonho (cliente e servidor).

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** CPF válido: 11 dígitos, não repetidos, com os dois dígitos verificadores corretos. */
export function cpfValido(valor: string): boolean {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const digito = (base: string, pesoInicial: number) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) soma += Number(base[i]) * (pesoInicial - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return digito(cpf.slice(0, 9), 10) === Number(cpf[9]) && digito(cpf.slice(0, 10), 11) === Number(cpf[10]);
}

/** Telefone brasileiro com DDD: 10 dígitos (fixo) ou 11 (celular, começando com 9 após o DDD). */
export function telefoneValido(valor: string): boolean {
  const tel = somenteDigitos(valor);
  if (tel.length === 10) return /^[1-9]{2}[2-8]\d{7}$/.test(tel);
  if (tel.length === 11) return /^[1-9]{2}9\d{8}$/.test(tel);
  return false;
}

export function formatarCpf(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

export function formatarTelefone(valor: string): string {
  const d = somenteDigitos(valor).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
