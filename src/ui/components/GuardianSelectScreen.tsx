import { useState } from "react";
import { guardianIdsFor } from "../../data/deck";
import { guardianCards } from "../../data/guardians";
import { CardView } from "./card/CardView";

interface GuardianSelectScreenProps {
  onConfirm: (guardianIds: string[]) => void;
}

/**
 * Pantalla previa a la partida: el jugador elige 1 tipo de Guardián del roster disponible y
 * juega con 4 copias de ese mismo tipo (p. ej. elige el Chivo -> sus 4 Guardianes son 4 Chivos).
 * El oponente recibe su propia elección aleatoria de 1 tipo del mismo roster al iniciar la
 * partida (ver engine/state.ts::createInitialGameState).
 */
export function GuardianSelectScreen({ onConfirm }: GuardianSelectScreenProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function pickRandom() {
    const random = guardianCards[Math.floor(Math.random() * guardianCards.length)];
    setSelectedId(random.id);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 px-4 py-10 text-center">
      <div>
        <h1 className="text-2xl font-black tracking-wide text-amber-400 sm:text-3xl">GUARDIANES</h1>
        <p className="mt-1 text-sm text-slate-400">Elige el Guardián que te protegerá. Jugarás con 4 copias suyas.</p>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        {guardianCards.map((def) => (
          <CardView
            key={def.id}
            card={{ instanceId: def.id, definitionId: def.id }}
            size="md"
            selectable
            selected={selectedId === def.id}
            onClick={() => setSelectedId(def.id)}
          />
        ))}
      </div>

      {selectedId && (
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-300">Tus 4 Guardianes:</p>
          <div className="flex justify-center gap-2">
            {guardianIdsFor(selectedId).map((id, i) => (
              <CardView key={i} card={{ instanceId: `${id}-preview-${i}`, definitionId: id }} size="sm" />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={pickRandom}
            className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700"
          >
            🎲 Elegir al azar
          </button>
          <button
            type="button"
            disabled={!selectedId}
            onClick={() => selectedId && onConfirm(guardianIdsFor(selectedId))}
            className="rounded bg-amber-500 px-6 py-2 text-sm font-bold text-black hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            Empezar partida
          </button>
        </div>
      </div>
    </div>
  );
}
