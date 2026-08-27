import { getCardDefinition } from "../../data/cards";
import type { CardInstance } from "../../engine/types";

interface HandCardActionSheetProps {
  card: CardInstance;
  canPlay: boolean;
  playDisabledReason?: string;
  onPlay: () => void;
  onView: () => void;
  onClose: () => void;
}

/** Mini menú contextual al tocar una carta de la mano: Jugar / Ver / Leer. */
export function HandCardActionSheet({ card, canPlay, playDisabledReason, onPlay, onView, onClose }: HandCardActionSheetProps) {
  const def = getCardDefinition(card.definitionId);
  return (
    <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose}>
      <div
        className="absolute inset-x-0 bottom-[13.5rem] flex justify-center px-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-w-[220px] overflow-hidden rounded-xl border-2 border-amber-800/30 bg-amber-50 shadow-2xl">
          <p className="truncate border-b border-amber-800/20 px-3 py-2 font-display text-xs font-bold text-amber-900">{def.name}</p>
          <button
            type="button"
            disabled={!canPlay}
            title={playDisabledReason}
            onClick={onPlay}
            className="block w-full px-3 py-2.5 text-left text-sm font-semibold text-amber-950 active:bg-amber-200/60 disabled:cursor-not-allowed disabled:text-amber-900/40"
          >
            ▶️ Jugar
            {!canPlay && playDisabledReason && <span className="block text-[10px] font-normal text-amber-900/50">{playDisabledReason}</span>}
          </button>
          <button type="button" onClick={onView} className="block w-full border-t border-amber-800/20 px-3 py-2.5 text-left text-sm text-amber-900 active:bg-amber-200/60">
            🔍 Ver carta
          </button>
          <button type="button" onClick={onView} className="block w-full border-t border-amber-800/20 px-3 py-2.5 text-left text-sm text-amber-900 active:bg-amber-200/60">
            📖 Leer carta
          </button>
          <button type="button" onClick={onClose} className="block w-full border-t border-amber-800/20 px-3 py-2 text-left text-xs text-amber-900/60 active:bg-amber-200/60">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
