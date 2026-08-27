import { useCardTheme } from "../../context/CardThemeContext";
import { CARD_SIZE_STYLES } from "../card/CardView";

export function GraveyardPile({ count, size = "md", onClick }: { count: number; size?: "sm" | "md" | "lg"; onClick: () => void }) {
  const isWatercolor = useCardTheme() === "watercolor";
  return (
    <button
      type="button"
      onClick={onClick}
      title="Ver Cementerio"
      className={[
        "relative flex flex-col items-center justify-center gap-1 rounded-md border-2",
        isWatercolor
          ? "border-stone-500/50 bg-gradient-to-br from-stone-200 to-stone-300 text-stone-600 hover:border-stone-600 hover:text-stone-800"
          : "border-stone-600 bg-gradient-to-br from-stone-800 to-black text-stone-400 hover:border-stone-400 hover:text-stone-200",
        CARD_SIZE_STYLES[size],
      ].join(" ")}
    >
      <span className="text-lg">💀</span>
      <span className="text-[10px] font-semibold">Cementerio</span>
      <span
        className={[
          "absolute -bottom-2 -right-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold ring-1",
          isWatercolor ? "bg-amber-50 text-amber-900 ring-amber-700/60" : "bg-slate-900 text-slate-100 ring-slate-600",
        ].join(" ")}
      >
        {count}
      </span>
    </button>
  );
}
