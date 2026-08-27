import type { GamePhase } from "../../engine/types";

const PHASES: { key: GamePhase; label: string; icon: string }[] = [
  { key: "draw", label: "Robar", icon: "🂠" },
  { key: "summon", label: "Invocar", icon: "⚔️" },
  { key: "spell", label: "Magia", icon: "✨" },
  { key: "battle", label: "Batalla", icon: "🗡️" },
  { key: "end", label: "Fin", icon: "🏁" },
];

/**
 * Carrusel horizontal de fases en un solo renglón (mismo lenguaje visual que
 * `PhaseActionStack`, pero horizontal): la fase actual va al frente con su nombre completo,
 * las demás se muestran solo como icono con la opacidad decreciendo según su distancia a la
 * actual — así siempre caben las 5 sin que el renglón se parta en dos líneas. La etiqueta
 * "Turno de X" vive en el header (ver MobileGameBoard), no aquí, para no sumar otro renglón.
 */
export function MobilePhaseTracker({ phase }: { phase: GamePhase }) {
  const currentIndex = PHASES.findIndex((p) => p.key === phase);

  return (
    <div className="flex items-center justify-center py-1">
        {PHASES.map((p, i) => {
          const distance = Math.abs(i - currentIndex);
          const isCurrent = distance === 0;
          const fade = isCurrent ? "opacity-100" : distance === 1 ? "opacity-60" : "opacity-30";
          return (
            <div key={p.key} className={`flex items-center transition-all duration-300 ${fade}`}>
              {i > 0 && <span className="px-0.5 text-[10px] text-amber-900/40">→</span>}
              {isCurrent ? (
                <span className="flex animate-phase-pulse items-center gap-1 rounded-full border border-amber-800/40 bg-gradient-to-b from-amber-400 to-amber-600 px-2.5 py-1 text-[11px] font-bold text-amber-950 shadow-sm">
                  <span>{p.icon}</span>
                  <span className="font-display">{p.label}</span>
                </span>
              ) : (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-800/30 bg-amber-100/70 text-[11px] text-amber-900/70">
                  {p.icon}
                </span>
              )}
            </div>
          );
        })}
    </div>
  );
}
