import type { CardInstance } from "../../../engine/types";
import { useCardTheme } from "../../context/CardThemeContext";
import { CardView } from "../card/CardView";
import { Modal } from "./Modal";

interface GraveyardModalProps {
  title: string;
  helperText?: string;
  cards: CardInstance[];
  onClose?: () => void;
  /** Si se pasa, las cartas con instanceId incluido en este set son seleccionables (para elegir el objetivo de una Magia). */
  selectableIds?: Set<string>;
  selectedIds?: Set<string>;
  onSelectCard?: (card: CardInstance) => void;
  /** Acciones de confirmación cuando el modal se usa para elegir el objetivo de una Magia — el
   * modal cubre toda la pantalla (z-50), así que la barra de confirmación de abajo queda
   * inalcanzable: estos botones viven dentro del propio modal. */
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  confirmLabel?: string;
  onCancel?: () => void;
}

export function GraveyardModal({
  title,
  helperText,
  cards,
  onClose,
  selectableIds,
  selectedIds,
  onSelectCard,
  onConfirm,
  confirmDisabled,
  confirmLabel = "Confirmar",
  onCancel,
}: GraveyardModalProps) {
  const isWatercolor = useCardTheme() === "watercolor";
  return (
    <Modal title={title} onClose={onClose}>
      {helperText && <p className={isWatercolor ? "mb-3 text-sm text-amber-800" : "mb-3 text-sm text-amber-300"}>{helperText}</p>}
      {cards.length === 0 ? (
        <p className={isWatercolor ? "text-sm text-amber-900/50" : "text-sm text-slate-400"}>El Cementerio está vacío.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {cards.map((card) => {
            const selectable = selectableIds?.has(card.instanceId) ?? false;
            return (
              <CardView
                key={card.instanceId}
                card={card}
                size="sm"
                selectable={selectable}
                selected={selectedIds?.has(card.instanceId) ?? false}
                disabledReason={selectableIds && !selectable ? "No es un objetivo válido." : undefined}
                onClick={selectable && onSelectCard ? () => onSelectCard(card) : undefined}
              />
            );
          })}
        </div>
      )}
      {(onConfirm || onCancel) && (
        <div className={`mt-4 flex justify-end gap-2 border-t pt-3 ${isWatercolor ? "border-amber-800/20" : "border-slate-800"}`}>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className={
                isWatercolor
                  ? "rounded-full border border-amber-800/30 bg-amber-200/60 px-3 py-1.5 text-sm font-medium text-amber-900 hover:bg-amber-300/60"
                  : "rounded bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-600"
              }
            >
              Cancelar
            </button>
          )}
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmDisabled}
              className={
                isWatercolor
                  ? "rounded-full border border-amber-800/50 bg-gradient-to-b from-amber-400 to-amber-600 px-3 py-1.5 text-sm font-bold text-amber-950 hover:from-amber-500 hover:to-amber-700 disabled:cursor-not-allowed disabled:border-amber-800/20 disabled:from-amber-200 disabled:to-amber-200 disabled:text-amber-700/50"
                  : "rounded bg-amber-500 px-3 py-1.5 text-sm font-bold text-black hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              }
            >
              {confirmLabel}
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}
