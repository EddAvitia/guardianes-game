import { useState } from "react";
import { getAttackableMonsters } from "../../../engine/selectors";
import type { GameState } from "../../../engine/types";

/** Panel de inspección de estado para desarrollo/playtesting (ver BUILD_GAME.md §"Estado y depuración"). */
export function DebugPanel({ state }: { state: GameState }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-0 left-0 z-20 m-2 max-w-xs rounded-md border border-slate-700 bg-slate-900/95 text-[11px] text-slate-300 shadow-xl">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full rounded-t-md bg-slate-800 px-2 py-1 text-left font-semibold text-slate-200"
      >
        🐞 Debug {open ? "▲" : "▼"}
      </button>
      {open && (
        <div className="max-h-80 space-y-1 overflow-y-auto p-2">
          <p>Fase: <b>{state.phase}</b></p>
          <p>Turno #{state.turnNumber} — activo: <b>{state.currentPlayer}</b></p>
          <p>Debe descartar: {String(state.mustDiscardToLimit)}</p>
          {(["player", "opponent"] as const).map((id) => (
            <div key={id} className="rounded bg-slate-800/60 p-1">
              <p className="font-semibold">{id}</p>
              <p>Invocación usada: {String(state.players[id].normalSummonUsed)}</p>
              <p>Magia jugada: {String(state.players[id].spellPlayedThisTurn)}</p>
              <p>Trampa activada: {String(state.players[id].trapActivatedThisTurn)}</p>
              <p>Puede atacar con: {getAttackableMonsters(state, id).length}</p>
            </div>
          ))}
          <p>pendingAction:</p>
          <pre className="whitespace-pre-wrap break-words rounded bg-black/40 p-1">
            {state.pendingAction ? JSON.stringify(state.pendingAction, null, 1) : "null"}
          </pre>
          <p>Ganador: {state.winner ?? "—"} {state.winReason ? `(${state.winReason})` : ""}</p>
        </div>
      )}
    </div>
  );
}
