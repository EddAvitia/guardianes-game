import type { CardInstance } from "../../../engine/types";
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
  return (
    <Modal title={title} onClose={onClose}>
      {helperText && <p className="mb-3 text-sm text-amber-300">{helperText}</p>}
      {cards.length === 0 ? (
        <p className="text-sm text-slate-400">El Cementerio está vacío.</p>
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
        <div className="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3">
          {onCancel && (
            <button type="button" onClick={onCancel} className="rounded bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-600">
              Cancelar
            </button>
          )}
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmDisabled}
              className="rounded bg-amber-500 px-3 py-1.5 text-sm font-bold text-black hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}
