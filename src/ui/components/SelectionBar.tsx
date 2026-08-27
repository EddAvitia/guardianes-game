import type { ReactNode } from "react";

interface SelectionBarProps {
  message: string;
  subMessage?: string;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  confirmLabel?: string;
  onCancel?: () => void;
  cancelLabel?: string;
  extra?: ReactNode;
  tone?: "info" | "warning";
}

/** Barra contextual fija (funciona como panel de confirmación en escritorio y como barra de
 * acciones en mobile — ver BUILD_GAME.md §"Diseño responsive"). */
export function SelectionBar({
  message,
  subMessage,
  onConfirm,
  confirmDisabled,
  confirmLabel = "Confirmar",
  onCancel,
  cancelLabel = "Cancelar",
  extra,
  tone = "info",
}: SelectionBarProps) {
  return (
    <div
      className={[
        "sticky bottom-0 z-30 flex flex-col gap-2 border-t px-3 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.4)] sm:flex-row sm:items-center sm:justify-between",
        tone === "warning" ? "border-amber-500 bg-amber-950/95" : "border-indigo-500 bg-indigo-950/95",
      ].join(" ")}
    >
      <div className="text-sm">
        <p className="font-semibold text-slate-100">{message}</p>
        {subMessage && <p className="text-xs text-slate-300">{subMessage}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {extra}
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-600">
            {cancelLabel}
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
    </div>
  );
}
