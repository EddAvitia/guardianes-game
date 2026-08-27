import type { GamePhase } from "../../engine/types";

const STEPS: { phase: GamePhase; label: string }[] = [
  { phase: "draw", label: "Robar" },
  { phase: "summon", label: "Continuar a Magia" },
  { phase: "spell", label: "Continuar a Batalla" },
  { phase: "battle", label: "Terminar turno" },
];

/**
 * Carrusel vertical de la acción de la fase actual: la acción ya resuelta queda casi oculta
 * arriba (opacidad ~20%), la actual es el botón prominente y tocable, y la próxima se asoma
 * debajo (opacidad ~50%) para que el jugador sepa qué sigue sin distraerse de la fase presente.
 * El botón frontal siempre despacha ADVANCE_PHASE (en fase de batalla eso internamente termina
 * el turno — ver reducer.ts).
 */
export function PhaseActionStack({ phase, disabled, onAdvance }: { phase: GamePhase; disabled: boolean; onAdvance: () => void }) {
  const currentIndex = STEPS.findIndex((s) => s.phase === phase);
  const isDrawGate = phase === "draw";

  return (
    <div className="relative h-16 w-36">
      {STEPS.map((step, idx) => {
        const offset = idx - currentIndex;
        if (offset < -1 || offset > 1) return null;
        const isCurrent = offset === 0;
        const isPast = offset === -1;
        const inactive = isDrawGate || disabled;

        return (
          <button
            key={step.phase}
            type="button"
            disabled={!isCurrent || inactive}
            onClick={isCurrent ? onAdvance : undefined}
            className={[
              "absolute inset-x-0 flex items-center justify-center rounded-full border px-2.5 py-1.5 text-[10px] font-bold shadow-lg transition-all duration-300 font-display",
              isCurrent
                ? `top-4 z-10 scale-100 border-amber-800/50 opacity-100 ${inactive ? "cursor-not-allowed bg-amber-200/70 text-amber-800/60" : "bg-gradient-to-b from-amber-400 to-amber-600 text-amber-950 active:from-amber-500 active:to-amber-700"}`
                : isPast
                  ? "top-0 scale-90 border-amber-800/20 bg-amber-100/50 text-amber-900/40 opacity-20 pointer-events-none"
                  : "top-9 scale-90 border-amber-800/30 bg-amber-100/70 text-amber-900/70 opacity-50 pointer-events-none",
            ].join(" ")}
          >
            {isCurrent && isDrawGate ? "Descarta primero…" : step.label}
          </button>
        );
      })}
    </div>
  );
}
