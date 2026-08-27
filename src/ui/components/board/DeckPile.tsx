import { CardBack } from "../card/CardBack";

export function DeckPile({ count, size = "md" }: { count: number; size?: "sm" | "md" | "lg" }) {
  return (
    <div className="relative">
      <CardBack size={size} label="Mazo" />
      <span className="absolute -bottom-2 -right-2 rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-100 ring-1 ring-slate-600">
        {count}
      </span>
    </div>
  );
}
