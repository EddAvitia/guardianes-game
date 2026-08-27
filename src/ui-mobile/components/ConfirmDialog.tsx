interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  cancelLabel?: string;
  onCancel?: () => void;
  tone?: "info" | "warning";
}

/**
 * Diálogo central de confirmación (mobile). A diferencia de la barra inferior del desktop, este
 * diálogo solo se monta *después* de que la selección de objetivos ya está completa (o resuelta
 * sola por `autoFillIfForced`) — mientras el jugador está tocando objetivos en el tablero no
 * existe ningún overlay, así que nunca compite con esa selección. Se ancla en la franja central
 * entre ambas filas de monstruos, dejando las dos zonas de monstruos visibles.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  onConfirm,
  confirmDisabled,
  cancelLabel = "Cancelar",
  onCancel,
  tone = "info",
}: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-1/2 z-40 flex -translate-y-1/2 justify-center px-4">
      <div
        className={[
          "pointer-events-auto w-full max-w-xs rounded-xl border-2 p-3 text-center shadow-2xl",
          tone === "warning" ? "border-red-700/60 bg-red-50" : "border-amber-700/60 bg-amber-50",
        ].join(" ")}
      >
        <p className="font-display text-sm font-bold text-amber-950">{title}</p>
        {message && <p className="mt-1 text-xs text-amber-900/70">{message}</p>}
        <div className="mt-3 flex justify-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full border border-amber-800/30 bg-amber-200/70 px-4 py-1.5 text-sm font-medium text-amber-900 active:bg-amber-300/70"
            >
              {cancelLabel}
            </button>
          )}
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmDisabled}
              className="rounded-full border border-amber-800/50 bg-gradient-to-b from-amber-400 to-amber-600 px-4 py-1.5 text-sm font-bold text-amber-950 active:from-amber-500 active:to-amber-700 disabled:cursor-not-allowed disabled:border-amber-800/20 disabled:from-amber-200 disabled:to-amber-200 disabled:text-amber-700/50"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
