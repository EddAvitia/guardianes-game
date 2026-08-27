import { useState } from "react";
import { guardianIdsFor } from "../../data/deck";
import { guardianCards } from "../../data/guardians";
import introWatercolorBg from "../../ui-mobile/assets/backgrounds/intro-watercolor.png";
import { useCardTheme } from "../context/CardThemeContext";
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
  const isWatercolor = useCardTheme() === "watercolor";

  function pickRandom() {
    const random = guardianCards[Math.floor(Math.random() * guardianCards.length)];
    setSelectedId(random.id);
  }

  return (
    <div
      className={
        isWatercolor
          ? "flex min-h-screen flex-col items-center justify-center gap-6 bg-amber-50 bg-cover bg-center px-4 py-10 text-center font-parchment"
          : "flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 px-4 py-10 text-center"
      }
      style={isWatercolor ? { backgroundImage: `url(${introWatercolorBg})` } : undefined}
    >
      <div className={isWatercolor ? "rounded-2xl bg-white/50 px-6 py-4 backdrop-blur-sm" : undefined}>
        <h1 className={isWatercolor ? "font-display text-2xl font-bold tracking-wide text-amber-800 sm:text-3xl" : "text-2xl font-black tracking-wide text-amber-400 sm:text-3xl"}>
          GUARDIANES
        </h1>
        <p className={isWatercolor ? "mt-1 text-sm text-amber-950/80" : "mt-1 text-sm text-slate-400"}>
          Elige el Guardián que te protegerá. Jugarás con 4 copias suyas.
        </p>
      </div>

      <div className={`grid grid-cols-4 gap-3 sm:grid-cols-8 ${isWatercolor ? "rounded-2xl bg-white/40 p-3 backdrop-blur-sm" : ""}`}>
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
          <p className={isWatercolor ? "mb-2 text-sm font-semibold text-amber-900" : "mb-2 text-sm font-semibold text-slate-300"}>Tus 4 Guardianes:</p>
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
            className={
              isWatercolor
                ? "rounded-full border border-amber-800/30 bg-amber-200/70 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-300/70"
                : "rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700"
            }
          >
            🎲 Elegir al azar
          </button>
          <button
            type="button"
            disabled={!selectedId}
            onClick={() => selectedId && onConfirm(guardianIdsFor(selectedId))}
            className={
              isWatercolor
                ? "rounded-full border border-amber-800/50 bg-gradient-to-b from-amber-400 to-amber-600 px-6 py-2 text-sm font-bold text-amber-950 hover:from-amber-500 hover:to-amber-700 disabled:cursor-not-allowed disabled:border-amber-800/20 disabled:from-amber-200 disabled:to-amber-200 disabled:text-amber-700/50"
                : "rounded bg-amber-500 px-6 py-2 text-sm font-bold text-black hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            }
          >
            Empezar partida
          </button>
        </div>
      </div>
    </div>
  );
}
