import BottomNav from "@/components/BottomNav";
import TopBar from "@/components/TopBar";
import AvisoPrivacidade from "@/components/AvisoPrivacidade";
import Link from "next/link";

export const metadata = { title: "Termos e Privacidade | AMAR" };

function IconArrowLeft() {
  return (
    <svg aria-hidden className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TermosPrivacidadePage() {
  return (
    <div className="relative flex min-h-screen flex-col" style={{ backgroundColor: "var(--bg-app)" }}>
      <TopBar />
      <main className="relative flex flex-1 flex-col gap-6 pb-32 pt-24">
        <Link href="/menu" className="inline-flex w-fit items-center gap-2 transition hover:opacity-80" style={{ color: "var(--text-secondary)" }}>
          <IconArrowLeft />
          <span className="text-sm font-medium">Voltar</span>
        </Link>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>Termos e Privacidade</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Como o AMAR trata os seus dados
          </p>
        </div>

        <div className="rounded-2xl px-5 py-5" style={{ backgroundColor: "var(--bg-surface)", color: "var(--surface-text-primary)" }}>
          <AvisoPrivacidade />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
