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
        <div className="w-full max-w-[220px] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
          <p className="truncate border-b border-slate-800 px-3 py-2 text-xs font-bold text-amber-300">{def.name}</p>
          <button
            type="button"
            disabled={!canPlay}
            title={playDisabledReason}
            onClick={onPlay}
            className="block w-full px-3 py-2.5 text-left text-sm font-semibold text-slate-100 active:bg-slate-800 disabled:cursor-not-allowed disabled:text-slate-500"
          >
            ▶️ Jugar
            {!canPlay && playDisabledReason && <span className="block text-[10px] font-normal text-slate-500">{playDisabledReason}</span>}
          </button>
          <button type="button" onClick={onView} className="block w-full border-t border-slate-800 px-3 py-2.5 text-left text-sm text-slate-200 active:bg-slate-800">
            🔍 Ver carta
          </button>
          <button type="button" onClick={onView} className="block w-full border-t border-slate-800 px-3 py-2.5 text-left text-sm text-slate-200 active:bg-slate-800">
            📖 Leer carta
          </button>
          <button type="button" onClick={onClose} className="block w-full border-t border-slate-800 px-3 py-2 text-left text-xs text-slate-400 active:bg-slate-800">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
