import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import TopBar from "@/components/TopBar";

export const metadata = { title: "Página não encontrada | AMAR" };

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col" style={{ backgroundColor: "var(--bg-app)" }}>
      <TopBar />
      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pb-32 pt-24 text-center">
        <h1 className="text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Página não encontrada
        </h1>
        <p className="max-w-sm text-sm" style={{ color: "var(--text-secondary)" }}>
          O endereço pode ter mudado ou o conteúdo não está mais disponível.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full px-6 py-3 text-sm font-semibold"
            style={{ backgroundColor: "var(--button-primary-bg)", color: "var(--button-primary-text)" }}
          >
            Ir para o início
          </Link>
          <Link
            href="/servicos"
            className="rounded-full border px-6 py-3 text-sm font-semibold"
            style={{ borderColor: "var(--border-soft)", color: "var(--text-primary)" }}
          >
            Ver serviços
          </Link>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
