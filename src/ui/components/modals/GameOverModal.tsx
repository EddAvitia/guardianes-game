import type { PlayerId, WinReason } from "../../../engine/types";

const REASON_LABEL: Record<WinReason, string> = {
  no_guardians: "se quedó sin Guardianes disponibles.",
  empty_deck: "no pudo robar: su Mazo Principal se quedó vacío.",
};

export function GameOverModal({
  winner,
  reason,
  onRestart,
}: {
  winner: PlayerId;
  reason: WinReason;
  onRestart: () => void;
}) {
  const winnerLabel = winner === "player" ? "¡Ganaste!" : "El oponente ganó";
  const loserLabel = winner === "player" ? "El oponente" : "Tú";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-xl border border-amber-500/60 bg-slate-900 p-6 text-center shadow-2xl">
        <h1 className="mb-2 text-2xl font-black text-amber-400">{winnerLabel}</h1>
        <p className="mb-6 text-sm text-slate-300">
          {loserLabel} {REASON_LABEL[reason]}
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="w-full rounded-lg bg-amber-500 px-4 py-2 font-bold text-black hover:bg-amber-400"
        >
          Nueva Partida
        </button>
      </div>
    </div>
  );
}
