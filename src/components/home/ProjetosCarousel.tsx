"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, A11y, Navigation } from "swiper/modules";
import Image from "next/image";
import type { AmarProjeto } from "@/lib/directus";

// Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

function SlideCard({
  title,
  description,
  imagemCapa,
  linkImagem,
  ctaHref,
  onCardClick,
}: {
  title: string;
  description: string;
  imagemCapa?: string | { id: string; type: string | null } | null;
  linkImagem?: string | null;
  ctaHref: string;
  onCardClick: () => void;
}) {
  // Prioriza linkImagem (URL externa) sobre imagem_capa (arquivo do Directus, servido via /api/assets)
  let imageUrl = linkImagem || null;
  if (!imageUrl) {
    const imageId = typeof imagemCapa === 'object' && imagemCapa !== null ? imagemCapa.id : imagemCapa;
    imageUrl = imageId ? `/api/assets/${imageId}` : null;
  }

  return (
    <div
      onClick={onCardClick}
      className="group cursor-pointer rounded-2xl overflow-hidden shadow-md ring-1 ring-black/5 dark:ring-white/10 flex flex-col h-full"
      style={{ color: "var(--text-primary)" }}
    >
      <div className="relative h-48 w-full">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            unoptimized={!!linkImagem} // Helpful if linkImagem points to external domains not in next.config
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center p-6 text-center">
            <h3 className="text-white text-2xl font-bold shadow-sm">{title}</h3>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 p-6 flex-1" style={{ backgroundColor: "var(--bg-surface)", color: "var(--surface-text-primary)" }}>
        {/* Mostramos o título sempre para facilitar a leitura se a imagem não carregar ou for muito escura */}
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        
        {description && <p className="text-sm line-clamp-2" style={{ color: "var(--surface-text-secondary)" }}>{description}</p>}
        
        <div className="mt-auto pt-2 flex flex-wrap gap-3">
          <Link
            href={ctaHref || "#"}
            onClick={(e) => e.stopPropagation()}
            suppressHydrationWarning
            className="inline-flex w-full items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Saiba mais
            <span aria-hidden="true" className="material-symbols-outlined ml-2 text-[20px]">arrow_forward</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ProjetosCarousel({ projetos = [] }: { projetos?: AmarProjeto[] }) {
  const router = useRouter();
  // Botões de navegação guardados em estado (não em ref) para o Swiper recebê-los após montar.
  const [prevEl, setPrevEl] = useState<HTMLButtonElement | null>(null);
  const [nextEl, setNextEl] = useState<HTMLButtonElement | null>(null);

  if (!projetos || projetos.length === 0) return null;

  return (
    <div className="w-full">
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-1/2 -translate-y-1/2 hidden w-full items-center justify-between px-2 lg:flex z-10">
          <button
            ref={setPrevEl}
            type="button"
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-gray-900 shadow-md ring-1 ring-black/10 backdrop-blur hover:bg-white lg:hover:scale-105"
            aria-label="Anterior"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="opacity-80">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            ref={setNextEl}
            type="button"
            className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-gray-900 shadow-md ring-1 ring-black/10 backdrop-blur hover:bg-white lg:hover:scale-105"
            aria-label="Próximo"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="opacity-80">
              <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <Swiper
          key={prevEl && nextEl ? "com-navegacao" : "sem-navegacao"}
          modules={[Pagination, A11y, Navigation]}
          slidesPerView={1}
          spaceBetween={24}
          loop={false}
          pagination={{ clickable: true }}
          navigation={prevEl && nextEl ? { enabled: true, prevEl, nextEl } : false}
          className="!px-1 !pb-10"
        >
          {projetos.map((projeto) => {
            const isExternal = projeto.tipo_link === 'externo' || (projeto.link_destino && projeto.link_destino.startsWith('http'));
            const link = projeto.link_destino || "#";

            return (
              <SwiperSlide key={projeto.id} className="h-auto">
                <SlideCard
                  title={projeto.titulo || "Projeto"}
                  description={projeto.descricao || ""}
                  imagemCapa={projeto.imagem_capa}
                  linkImagem={projeto.link_imagem}
                  ctaHref={link}
                  onCardClick={() => {
                    if (isExternal) {
                      window.open(link, '_blank');
                    } else {
                      router.push(link);
                    }
                  }}
                />
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </div>
  );
}
