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
          tone === "warning" ? "border-amber-400 bg-amber-950" : "border-indigo-400 bg-slate-900",
        ].join(" ")}
      >
        <p className="text-sm font-bold text-slate-100">{title}</p>
        {message && <p className="mt-1 text-xs text-slate-300">{message}</p>}
        <div className="mt-3 flex justify-center gap-2">
          {onCancel && (
            <button type="button" onClick={onCancel} className="rounded bg-slate-700 px-4 py-1.5 text-sm font-medium text-slate-200 active:bg-slate-600">
              {cancelLabel}
            </button>
          )}
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmDisabled}
              className="rounded bg-amber-500 px-4 py-1.5 text-sm font-bold text-black active:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
