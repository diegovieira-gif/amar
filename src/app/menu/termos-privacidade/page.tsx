import AvisoPrivacidade from "@/components/AvisoPrivacidade";
import Link from "next/link";
import { IconArrowLeft } from "@/components/icons";

export const metadata = { title: "Termos e Privacidade" };

export default function TermosPrivacidadePage() {
  return (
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
  );
}
