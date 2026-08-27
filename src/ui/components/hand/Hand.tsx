import type { CardInstance } from "../../../engine/types";
import { CardView } from "../card/CardView";

interface HandProps {
  hand: CardInstance[];
  size?: "sm" | "md" | "lg";
  isSelectable: (card: CardInstance) => boolean;
  isSelected: (card: CardInstance) => boolean;
  disabledReason: (card: CardInstance) => string | undefined;
  onCardClick: (card: CardInstance) => void;
}

export function Hand({ hand, size = "md", isSelectable, isSelected, disabledReason, onCardClick }: HandProps) {
  if (hand.length === 0) {
    return <div className="py-4 text-center text-xs text-slate-500">Sin cartas en mano.</div>;
  }
  return (
    <div className="flex flex-wrap justify-center gap-2 overflow-x-auto p-2">
      {hand.map((card) => (
        <CardView
          key={card.instanceId}
          card={card}
          size={size}
          selectable={isSelectable(card)}
          selected={isSelected(card)}
          disabledReason={disabledReason(card)}
          onClick={() => onCardClick(card)}
        />
      ))}
    </div>
  );
}
