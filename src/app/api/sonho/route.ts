import { NextResponse } from "next/server";
import { getDirectusConfig } from "@/lib/directus";
import { cpfValido, somenteDigitos, telefoneValido } from "@/lib/validacao";
import { ipDoCliente, verificarLimite } from "@/lib/rate-limit";

// 60 s de áudio em webm/opus ficam bem abaixo de 1 MB; 3 MB dá folga para outros codecs.
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
const MAX_BODY_BYTES = MAX_AUDIO_BYTES + 64 * 1024;

// Limites de envio: por pessoa (IP) e no total, para conter abuso do formulário público.
const LIMITE_POR_IP = { max: 5, janelaMs: 60 * 60 * 1000 };
const LIMITE_GLOBAL = { max: 300, janelaMs: 60 * 60 * 1000 };

function campo(formData: FormData, nome: string, max: number): string {
  const valor = formData.get(nome);
  return typeof valor === "string" ? valor.trim().slice(0, max) : "";
}

function erro(mensagem: string, status: number) {
  return NextResponse.json({ error: mensagem }, { status });
}

class CorpoMuitoGrande extends Error {}

// Lê o corpo contando bytes e interrompe ao passar do limite, mesmo sem Content-Length
// (uploads chunked), antes de interpretar o multipart.
async function lerCorpoLimitado(request: Request, limite: number): Promise<Uint8Array<ArrayBuffer>> {
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(new ArrayBuffer(0));
  const partes: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limite) {
      await reader.cancel().catch(() => {});
      throw new CorpoMuitoGrande();
    }
    partes.push(value);
  }
  const corpo = new Uint8Array(new ArrayBuffer(total));
  let offset = 0;
  for (const parte of partes) {
    corpo.set(parte, offset);
    offset += parte.byteLength;
  }
  return corpo;
}

export async function POST(request: Request) {
  const porIp = verificarLimite(`sonho:ip:${ipDoCliente(request.headers)}`, LIMITE_POR_IP.max, LIMITE_POR_IP.janelaMs);
  const global = verificarLimite("sonho:global", LIMITE_GLOBAL.max, LIMITE_GLOBAL.janelaMs);
  if (!porIp.permitido || !global.permitido) {
    const espera = Math.max(porIp.tentarEmSegundos, global.tentarEmSegundos);
    return NextResponse.json(
      { error: "Muitos envios em pouco tempo. Tente novamente mais tarde." },
      { status: 429, headers: { "Retry-After": String(espera) } },
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return erro("Áudio muito grande.", 413);
  }

  let fileId: string | null = null;
  // Só apaga o áudio quando o Directus confirmou que o registro NÃO foi criado.
  // Timeout ou queda de conexão são ambíguos: o registro pode ter sido salvo.
  let registroFalhouComCerteza = false;
  let directusUrl = "";
  let directusToken = "";

  try {
    ({ url: directusUrl, token: directusToken } = getDirectusConfig());
    let formData: FormData;
    try {
      const corpo = await lerCorpoLimitado(request, MAX_BODY_BYTES);
      formData = await new Response(corpo, {
        headers: { "content-type": request.headers.get("content-type") || "" },
      }).formData();
    } catch (e) {
      if (e instanceof CorpoMuitoGrande) return erro("Áudio muito grande.", 413);
      return erro("Envio inválido.", 400);
    }
    // Campo isca ("website"): invisível para pessoas, preenchido por robôs. Finge sucesso e descarta.
    if (campo(formData, "website", 200)) {
      return NextResponse.json({ success: true });
    }

    const file = formData.get("file");
    const nome = campo(formData, "nome", 120);
    const telefone = campo(formData, "telefone", 20);
    const cpf = campo(formData, "cpf", 14);

    if (formData.get("consentimento") !== "sim") {
      return erro("É necessário autorizar o uso dos dados.", 400);
    }
    if (!(file instanceof Blob) || file.size === 0) {
      return erro("Áudio não fornecido.", 400);
    }
    if (file.size > MAX_AUDIO_BYTES) {
      return erro("Áudio muito grande.", 413);
    }
    if (!file.type.startsWith("audio/")) {
      return erro("Formato de arquivo não aceito.", 415);
    }
    if (nome.length < 2) {
      return erro("Informe seu nome.", 400);
    }
    if (!telefoneValido(telefone)) {
      return erro("Telefone inválido. Use DDD + número.", 400);
    }
    if (!cpfValido(cpf)) {
      return erro("CPF inválido.", 400);
    }

    // 1. Upload do áudio (o título não leva o nome da pessoa)
    const fileFormData = new FormData();
    fileFormData.append("title", "Sonho - AMAR");
    fileFormData.append("file", file, "sonho.webm");

    const uploadRes = await fetch(`${directusUrl}/files`, {
      method: "POST",
      headers: { Authorization: `Bearer ${directusToken}` },
      body: fileFormData,
      signal: AbortSignal.timeout(15000),
    });
    if (!uploadRes.ok) {
      throw new Error(`Falha no upload do áudio (HTTP ${uploadRes.status})`);
    }
    const uploadData = await uploadRes.json();
    fileId = uploadData.data.id;

    // 2. Registro na coleção amar_sonhos
    const itemRes = await fetch(`${directusUrl}/items/amar_sonhos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${directusToken}`,
      },
      body: JSON.stringify({ nome, telefone: somenteDigitos(telefone), cpf: somenteDigitos(cpf), audio: fileId }),
      signal: AbortSignal.timeout(10000),
    });
    if (!itemRes.ok) {
      registroFalhouComCerteza = true;
      throw new Error(`Falha ao salvar o sonho (HTTP ${itemRes.status})`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro na API de Sonho:", error instanceof Error ? error.message : error);

    // Não deixa áudio órfão no Directus quando o registro com certeza não foi criado
    if (fileId && registroFalhouComCerteza && directusUrl && directusToken) {
      await fetch(`${directusUrl}/files/${encodeURIComponent(fileId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${directusToken}` },
        signal: AbortSignal.timeout(5000),
      }).catch(() => {});
    }

    return erro("Não foi possível enviar seu sonho agora. Tente novamente.", 500);
  }
}
