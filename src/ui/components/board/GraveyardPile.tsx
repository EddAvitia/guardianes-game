import { CARD_SIZE_STYLES } from "../card/CardView";

export function GraveyardPile({ count, size = "md", onClick }: { count: number; size?: "sm" | "md" | "lg"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Ver Cementerio"
      className={[
        "relative flex flex-col items-center justify-center gap-1 rounded-md border-2 border-stone-600",
        "bg-gradient-to-br from-stone-800 to-black text-stone-400 hover:border-stone-400 hover:text-stone-200",
        CARD_SIZE_STYLES[size],
      ].join(" ")}
    >
      <span className="text-lg">💀</span>
      <span className="text-[10px] font-semibold">Cementerio</span>
      <span className="absolute -bottom-2 -right-2 rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-100 ring-1 ring-slate-600">
        {count}
      </span>
    </button>
  );
}
