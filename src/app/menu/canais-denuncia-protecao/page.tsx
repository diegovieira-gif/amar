import BottomNav from "@/components/BottomNav";
import TopBar from "@/components/TopBar";
import Link from "next/link";

export const metadata = { title: "Canais de Denúncia e Proteção" };

function IconArrowLeft() {
  return (
    <svg aria-hidden className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconAlertCircle() {
  return (
    <svg aria-hidden className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="8" x2="12" y2="12" strokeLinecap="round" />
      <line x1="12" y1="16" x2="12.01" y2="16" strokeLinecap="round" />
    </svg>
  );
}

const HOTLINES = [
  { number: "180", label: "Central de Atendimento à Mulher", description: "Escuta e acolhe denúncias de violência contra a mulher. Ligação gratuita, 24 horas." },
  { number: "190", label: "Polícia Militar", description: "Para situações de risco imediato e emergência policial." },
  { number: "192", label: "SAMU", description: "Atendimento móvel de urgência em saúde." },
  { number: "100", label: "Disque Direitos Humanos", description: "Para denunciar violações de direitos humanos." },
];

export default function CanaisDenunciaProtecaoPage() {
  return (
    <div className="relative flex min-h-screen flex-col" style={{ backgroundColor: "var(--bg-app)" }}>
      <TopBar />
      <main className="relative flex flex-1 flex-col gap-6 pb-32 pt-24">
        <Link href="/menu" className="inline-flex w-fit items-center gap-2 transition hover:opacity-80" style={{ color: "var(--text-secondary)" }}>
          <IconArrowLeft />
          <span className="text-sm font-medium">Voltar</span>
        </Link>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Canais de Denúncia e Proteção
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Ligue de qualquer telefone. Se puder, sem sair do app.
          </p>
        </div>

        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border px-4 py-3"
          style={{ borderColor: "#be123c", backgroundColor: "#fff1f2", color: "#9f1239" }}
        >
          <IconAlertCircle />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Risco iminente?</p>
            <p className="text-sm">Se estiver em risco agora, ligue imediatamente para o 190 (Polícia) ou o 192 (SAMU).</p>
          </div>
        </div>

        <ul className="flex flex-col gap-4">
          {HOTLINES.map((item) => (
            <li key={item.number} className="rounded-3xl px-6 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.28)]" style={{ backgroundColor: "var(--bg-surface)" }}>
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-4xl font-bold" style={{ color: "var(--surface-text-primary)" }}>{item.number}</p>
                  <p className="mt-1 text-sm font-semibold" style={{ color: "var(--surface-text-primary)" }}>{item.label}</p>
                </div>
                <p className="text-sm" style={{ color: "var(--surface-text-secondary)" }}>{item.description}</p>
                <a
                  href={`tel:${item.number}`}
                  className="w-full rounded-full px-4 py-3 text-center text-sm font-semibold shadow-lg transition hover:opacity-90"
                  style={{ backgroundColor: "var(--button-primary-bg)", color: "var(--button-primary-text)" }}
                >
                  Ligar para o {item.number}
                </a>
              </div>
            </li>
          ))}
        </ul>

        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Seus dados são tratados com confidencialidade. Saiba como em{" "}
          <Link href="/menu/termos-privacidade" className="font-semibold underline">
            Termos e Privacidade
          </Link>
          .
        </p>
      </main>
      <BottomNav />
    </div>
  );
}
