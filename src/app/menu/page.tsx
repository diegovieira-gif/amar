import Link from "next/link";
import { IconChevronRight } from "@/components/icons";

export const metadata = { title: "Menu" };

// Demais itens (atendimento, empreendedorismo, cursos, delivery, sobre) ficam ocultos até terem conteúdo real.
// Ver ROTAS_EM_CONSTRUCAO em next.config.ts.
const MENU_ITEMS = [
  { id: "canais", label: "Canais de Denúncia", description: "Proteção e denúncia segura", href: "/menu/canais-denuncia-protecao", icon: "shield" },
  { id: "termos", label: "Termos e Privacidade", description: "Como tratamos seus dados", href: "/menu/termos-privacidade", icon: "policy" },
];

export default function MenuPage() {
  return (
    <main className="relative flex flex-1 flex-col gap-6 pb-32 pt-24">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>Menu</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Informações e suporte
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {MENU_ITEMS.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="flex items-center gap-4 rounded-2xl px-5 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
              style={{ backgroundColor: "var(--bg-surface)" }}
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: "var(--button-primary-bg)", color: "var(--button-primary-text)" }}
              >
                {item.icon}
              </span>
              <span className="flex flex-1 flex-col gap-1">
                <span className="text-base font-semibold" style={{ color: "var(--surface-text-primary)" }}>{item.label}</span>
                <span className="text-sm" style={{ color: "var(--surface-text-secondary)" }}>{item.description}</span>
              </span>
              <span style={{ color: "var(--surface-text-secondary)" }}>
                <IconChevronRight />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
