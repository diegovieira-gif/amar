"use client";

import { useState } from "react";

// O embed do Instagram carrega scripts e dados de terceiros (Meta). Para não enviar o IP da pessoa
// ao Instagram sem ela querer, e para a página abrir mais rápido, o embed só carrega depois de um toque.
export default function InstagramFacade({ embedUrl, titulo }: { embedUrl: string; titulo: string }) {
  const [carregado, setCarregado] = useState(false);

  if (carregado) {
    return (
      <iframe
        src={embedUrl}
        title={`Publicação do Instagram: ${titulo}`}
        className="block h-[480px] w-full border-none"
        allow="encrypted-media"
        loading="lazy"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <p className="text-sm" style={{ color: "var(--surface-text-secondary)" }}>
        Esta campanha tem uma publicação no Instagram. Ao abrir, o Instagram (Meta) recebe dados técnicos do seu aparelho.
      </p>
      <button
        type="button"
        onClick={() => setCarregado(true)}
        className="rounded-full px-6 py-3 text-sm font-semibold"
        style={{ backgroundColor: "var(--button-primary-bg)", color: "var(--button-primary-text)" }}
      >
        Ver publicação
      </button>
    </div>
  );
}
