import { NextResponse } from "next/server";

// 60 s de áudio em webm/opus ficam bem abaixo de 1 MB; 3 MB dá folga para outros codecs.
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
const MAX_BODY_BYTES = MAX_AUDIO_BYTES + 64 * 1024;

function campo(formData: FormData, nome: string, max: number): string {
  const valor = formData.get(nome);
  return typeof valor === "string" ? valor.trim().slice(0, max) : "";
}

function erro(mensagem: string, status: number) {
  return NextResponse.json({ error: mensagem }, { status });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return erro("Áudio muito grande.", 413);
  }

  let fileId: string | null = null;
  const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL;
  const directusToken = process.env.DIRECTUS_TOKEN;

  try {
    const formData = await request.formData();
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
    if (file.type && !file.type.startsWith("audio/")) {
      return erro("Formato de arquivo não aceito.", 415);
    }
    if (!nome || !telefone || !cpf) {
      return erro("Preencha nome, telefone e CPF.", 400);
    }
    if (!directusUrl || !directusToken) {
      throw new Error("Configurações do Directus ausentes no servidor.");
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
      body: JSON.stringify({ nome, telefone, cpf, audio: fileId }),
      signal: AbortSignal.timeout(10000),
    });
    if (!itemRes.ok) {
      throw new Error(`Falha ao salvar o sonho (HTTP ${itemRes.status})`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro na API de Sonho:", error instanceof Error ? error.message : error);

    // Não deixa áudio órfão no Directus se o registro falhou
    if (fileId && directusUrl && directusToken) {
      await fetch(`${directusUrl}/files/${encodeURIComponent(fileId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${directusToken}` },
        signal: AbortSignal.timeout(5000),
      }).catch(() => {});
    }

    return erro("Não foi possível enviar seu sonho agora. Tente novamente.", 500);
  }
}
