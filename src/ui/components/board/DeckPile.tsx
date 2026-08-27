import { useCardTheme } from "../../context/CardThemeContext";
import { CardBack } from "../card/CardBack";

export function DeckPile({ count, size = "md" }: { count: number; size?: "sm" | "md" | "lg" }) {
  const isWatercolor = useCardTheme() === "watercolor";
  return (
    <div className="relative">
      <CardBack size={size} label="Mazo" />
      <span
        className={[
          "absolute -bottom-2 -right-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold ring-1",
          isWatercolor ? "bg-amber-50 text-amber-900 ring-amber-700/60" : "bg-slate-900 text-slate-100 ring-slate-600",
        ].join(" ")}
      >
        {count}
      </span>
    </div>
  );
}
