import { getCardDefinition } from "../../../data/cards";
import { getEffectiveAttack } from "../../../engine/cardHelpers";
import type { CardInstance } from "../../../engine/types";
import { emojiForImageKey, realArtForCard } from "../../cardArt";

const TYPE_STYLES: Record<string, string> = {
  monster: "bg-gradient-to-b from-stone-700 to-stone-900 border-amber-600/70",
  guardian: "bg-gradient-to-b from-sky-800 to-sky-950 border-sky-400/70",
  spell: "bg-gradient-to-b from-emerald-800 to-emerald-950 border-emerald-400/70",
  trap: "bg-gradient-to-b from-fuchsia-800 to-fuchsia-950 border-fuchsia-400/70",
};

export const CARD_SIZE_STYLES: Record<"sm" | "md" | "lg", string> = {
  sm: "w-16 h-24 text-[9px] p-1 gap-0.5",
  md: "w-[5.5rem] h-[8.5rem] text-[11px] p-1.5 gap-1",
  lg: "w-32 h-48 text-xs p-2 gap-1.5",
};

const EMOJI_SIZE: Record<"sm" | "md" | "lg", string> = { sm: "text-lg", md: "text-2xl", lg: "text-4xl" };

interface CardViewProps {
  card: CardInstance;
  size?: "sm" | "md" | "lg";
  selected?: boolean;
  selectable?: boolean;
  disabledReason?: string;
  onClick?: () => void;
}

export function CardView({ card, size = "md", selected = false, selectable = false, disabledReason, onClick }: CardViewProps) {
  const def = getCardDefinition(card.definitionId);
  const isMonsterLike = def.type === "monster" || def.type === "guardian";
  const attack = isMonsterLike ? getEffectiveAttack(card) : null;
  const isBuffed = isMonsterLike && card.currentAttack !== undefined;
  const art = realArtForCard(def.id, def.type);

  const clickable = selectable && !disabledReason && Boolean(onClick);

  return (
    <button
      type="button"
      title={disabledReason ?? def.description ?? def.name}
      disabled={!clickable}
      onClick={onClick}
      className={[
        "relative flex flex-col rounded-md border-2 text-left text-stone-100 shadow-md transition-transform",
        TYPE_STYLES[def.type],
        CARD_SIZE_STYLES[size],
        clickable ? "cursor-pointer hover:-translate-y-1 hover:shadow-lg" : "cursor-default",
        disabledReason ? "opacity-40 grayscale" : "",
        selected ? "ring-4 ring-yellow-300 -translate-y-1" : "",
      ].join(" ")}
    >
      <div className="line-clamp-2 font-semibold leading-tight">{def.name}</div>
      <div className={`relative flex flex-1 items-center justify-center overflow-hidden rounded ${EMOJI_SIZE[size]}`}>
        {art ? (
          <img src={art} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          emojiForImageKey(def.image)
        )}
      </div>
      <div className="flex items-center justify-between text-[0.9em] leading-tight">
        {def.type === "monster" && <span className="rounded bg-black/30 px-1">N{def.level}</span>}
        {isMonsterLike ? (
          <span className={`rounded px-1 font-bold ${isBuffed ? "bg-yellow-500/80 text-black" : "bg-black/30"}`}>
            ATK {attack}
          </span>
        ) : (
          <span className="rounded bg-black/30 px-1 uppercase tracking-wide">{def.type === "spell" ? "Magia" : "Trampa"}</span>
        )}
      </div>
    </button>
  );
}
