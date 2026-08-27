import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose?: () => void;
  children: ReactNode;
}

/** Overlay simple, centrado en escritorio y ocupando el ancho completo abajo en mobile (bottom sheet). */
export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full overflow-y-auto rounded-t-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl sm:max-w-lg sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100">{title}</h2>
          {onClose && (
            <button type="button" onClick={onClose} className="rounded bg-slate-800 px-2 py-1 text-sm text-slate-300 hover:bg-slate-700">
              Cerrar
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
