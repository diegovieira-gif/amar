"use client";

import Link from "next/link";
import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import { IconChevronRight, getIconComponent } from "@/components/icons";

export type ServiceItem = {
  id: string;
  slug: string;
  titulo: string;
  descricao_curta: string | null;
};

export type CategoryItem = {
  slug: string;
  icone: string | null;
};

type Props = {
  category: CategoryItem;
  services: ServiceItem[];
};

export default function ServiceListClient({ category, services }: Props) {
  const [searchQuery, setSearchQuery] = useState("");

  // O React Compiler já memoriza este cálculo; não é preciso useMemo.
  const query = searchQuery.trim().toLowerCase();
  const filteredServices = query
    ? services.filter(
        (s) =>
          s.titulo.toLowerCase().includes(query) ||
          (s.descricao_curta ?? "").toLowerCase().includes(query),
      )
    : services;
  const iconKey = category.icone ?? undefined;

  return (
    <>
      <SearchBar
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="flex flex-col gap-8">
        {filteredServices.length > 0 ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3">
                {filteredServices.map((service) => {
                  const slug = service.slug;
                  const title = service.titulo;
                  const description = service.descricao_curta ?? "";

                  return (
                    <Link key={service.id} href={`/servicos/${category.slug}/${slug}`}>
                      <div
                        className="flex items-center gap-4 rounded-2xl px-5 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)]"
                        style={{ backgroundColor: 'var(--bg-surface)' }}
                      >
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: 'var(--button-primary-bg)' }}
                        >
                          {getIconComponent(iconKey)}
                        </div>
                        <div className="flex flex-1 flex-col gap-1">
                          <h3 className="text-base font-semibold" style={{ color: 'var(--surface-text-primary)' }}>
                            {title}
                          </h3>
                          <p className="text-sm line-clamp-2" style={{ color: 'var(--surface-text-secondary)' }}>
                            {description}
                          </p>
                        </div>
                        <div style={{ color: 'var(--surface-text-secondary)' }}>
                          <IconChevronRight />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-2xl border px-5 py-8 text-center" style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--accent-soft)' }}>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Nenhum serviço encontrado.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
