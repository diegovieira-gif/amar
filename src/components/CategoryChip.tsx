export type CategoryChipProps = {
  nome?: string;
  label?: string;
  icone?: string | null;
  cor_hex?: string | null;
  active?: boolean;
};

export default function CategoryChip({ nome, label, icone, cor_hex, active = false }: CategoryChipProps) {
  const displayNome = nome || label;

  return (
    <span
      className={`shrink-0 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "" : "hover:bg-[var(--accent-hover)]"}`}
      style={
        active
          ? {
              backgroundColor: cor_hex || 'var(--accent)',
              color: 'white',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
            }
          : {
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--text-secondary)',
            }
      }
    >
      {icone && (
        <span aria-hidden="true" className="material-symbols-outlined text-base">
          {icone}
        </span>
      )}
      {displayNome}
    </span>
  );
}
