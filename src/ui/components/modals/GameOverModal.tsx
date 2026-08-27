import type { PlayerId, WinReason } from "../../../engine/types";
import { useCardTheme } from "../../context/CardThemeContext";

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
  const isWatercolor = useCardTheme() === "watercolor";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div
        className={
          isWatercolor
            ? "w-full max-w-sm rounded-xl border-2 border-amber-700/60 bg-amber-50 p-6 text-center shadow-2xl font-parchment"
            : "w-full max-w-sm rounded-xl border border-amber-500/60 bg-slate-900 p-6 text-center shadow-2xl"
        }
      >
        <h1 className={isWatercolor ? "mb-2 font-display text-2xl font-bold text-amber-800" : "mb-2 text-2xl font-black text-amber-400"}>{winnerLabel}</h1>
        <p className={isWatercolor ? "mb-6 text-sm text-amber-900/70" : "mb-6 text-sm text-slate-300"}>
          {loserLabel} {REASON_LABEL[reason]}
        </p>
        <button
          type="button"
          onClick={onRestart}
          className={
            isWatercolor
              ? "w-full rounded-lg border border-amber-800/50 bg-gradient-to-b from-amber-400 to-amber-600 px-4 py-2 font-bold text-amber-950 hover:from-amber-500 hover:to-amber-700"
              : "w-full rounded-lg bg-amber-500 px-4 py-2 font-bold text-black hover:bg-amber-400"
          }
        >
          Nueva Partida
        </button>
      </div>
    </div>
  );
}
