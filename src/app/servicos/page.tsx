import Link from "next/link";
import { getCategorias } from "@/lib/content";
import { IconChevronRight, getIconComponent } from "@/components/icons";

export const metadata = {
  title: "Serviços",
  description: "Serviços da rede de proteção e acolhimento à mulher em Aracaju.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const categoriasRes = await getCategorias();
  const categories = categoriasRes.data;

  return (
    <main className="relative flex flex-1 flex-col gap-6 pb-32 pt-24">
      <div className="flex flex-col gap-2">
        <h1
          className="text-3xl font-semibold"
          style={{ color: "var(--text-primary)" }}
        >
          Serviços
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Escolha uma categoria para acessar os serviços
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3">
          {categories.length > 0 ? (
            categories.map((category) => (
              <Link
                key={category.id}
                href={`/servicos/${category.slug || category.id}`}
              >
                <div
                  className="flex items-center gap-4 rounded-2xl px-5 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: "var(--button-primary-bg)" }}
                  >
                    {getIconComponent(category.icone ?? undefined, "shield")}
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <h3
                      className="text-base font-semibold"
                      style={{ color: "var(--surface-text-primary)" }}
                    >
                      {category.nome || "Categoria"}
                    </h3>
                    <p
                      className="text-sm"
                      style={{ color: "var(--surface-text-secondary)" }}
                    >
                      Toque para ver os serviços disponíveis.
                    </p>
                  </div>
                  <div style={{ color: "var(--surface-text-secondary)" }}>
                    <IconChevronRight />
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div
              className="flex flex-col gap-4 rounded-2xl border px-5 py-8 text-center"
              style={{
                borderColor: "var(--border-soft)",
                backgroundColor: "var(--accent-soft)",
              }}
            >
              <p
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                {categoriasRes.ok
                  ? "Nenhuma categoria disponível no momento."
                  : "Não foi possível carregar as categorias agora. Tente novamente em alguns minutos."}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
