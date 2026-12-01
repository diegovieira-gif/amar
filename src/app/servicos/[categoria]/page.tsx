import BottomNav from "@/components/BottomNav";
import TopBar from "@/components/TopBar";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoria, getServicosDaCategoria } from "@/lib/content";
import ServiceListClient from "./ServiceListClient";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ categoria: string }>;
};

function IconArrowLeft() {
  return (
    <svg aria-hidden className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { categoria } = await params;
  const { data } = await getCategoria(categoria);
  return data
    ? { title: data.nome, description: `Serviços de ${data.nome} para mulheres em Aracaju.` }
    : { title: "Serviços" };
}

export default async function CategoryServicesPage({ params }: PageProps) {
  const { categoria: categoriaSlug } = await params;

  const [categoriaRes, servicosRes] = await Promise.all([
    getCategoria(categoriaSlug),
    getServicosDaCategoria(categoriaSlug),
  ]);
  const category = categoriaRes.data;

  if (!category && categoriaRes.ok) notFound();

  if (!category) {
    return (
      <div className="relative flex min-h-screen flex-col" style={{ backgroundColor: 'var(--bg-app)' }}>
        <TopBar />
        <main className="relative flex flex-1 flex-col gap-6 pb-32 pt-24">
          <Link href="/servicos" className="inline-flex w-fit items-center gap-2 transition" style={{ color: 'var(--text-secondary)' }}>
            <IconArrowLeft />
            <span className="text-sm font-medium">Voltar</span>
          </Link>
          <div className="flex flex-col gap-4 rounded-2xl border px-5 py-8 text-center" style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--accent-soft)' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Não foi possível carregar esta categoria agora. Tente novamente em alguns minutos.
            </p>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  const services = servicosRes.data.map((s) => ({
    id: s.id,
    slug: s.slug,
    titulo: s.titulo,
    descricao_curta: s.descricao_curta,
  }));

  return (
    <div className="relative flex min-h-screen flex-col" style={{ backgroundColor: 'var(--bg-app)' }}>
      <TopBar />
      <main className="relative flex flex-1 flex-col gap-6 pb-32 pt-24">
        <Link href="/servicos" className="inline-flex w-fit items-center gap-2 transition hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
          <IconArrowLeft />
          <span className="text-sm font-medium">Voltar</span>
        </Link>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {category.nome}
          </h1>
        </div>

        {!servicosRes.ok ? (
          <div className="flex flex-col gap-4 rounded-2xl border px-5 py-8 text-center" style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--accent-soft)' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Não foi possível carregar os serviços agora. Tente novamente em alguns minutos.
            </p>
          </div>
        ) : (
          <ServiceListClient category={{ slug: category.slug, icone: category.icone }} services={services} />
        )}
      </main>
      <BottomNav />
    </div>
  );
}
