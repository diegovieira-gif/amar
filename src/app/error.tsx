"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] erro inesperado:", error.digest ?? error.message);
  }, [error]);

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center"
      style={{ backgroundColor: "var(--bg-app)", color: "var(--text-primary)" }}
    >
      <h1 className="text-2xl font-semibold">Algo deu errado</h1>
      <p className="max-w-sm text-sm" style={{ color: "var(--text-secondary)" }}>
        Não foi possível abrir esta página agora. Tente novamente em alguns instantes.
        Em caso de emergência, ligue <a href="tel:180" className="font-semibold underline">180</a> ou{" "}
        <a href="tel:190" className="font-semibold underline">190</a>.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full px-6 py-3 text-sm font-semibold"
          style={{ backgroundColor: "var(--button-primary-bg)", color: "var(--button-primary-text)" }}
        >
          Tentar de novo
        </button>
        <Link
          href="/"
          className="rounded-full border px-6 py-3 text-sm font-semibold"
          style={{ borderColor: "var(--border-soft)", color: "var(--text-primary)" }}
        >
          Ir para o início
        </Link>
      </div>
    </main>
  );
}
