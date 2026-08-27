import type { GamePhase } from "../../../engine/types";

const PHASES: { key: GamePhase; label: string; icon: string }[] = [
  { key: "draw", label: "Robar", icon: "🂠" },
  { key: "summon", label: "Invocar", icon: "⚔️" },
  { key: "spell", label: "Magia", icon: "✨" },
  { key: "battle", label: "Batalla", icon: "🗡️" },
  { key: "end", label: "Fin", icon: "🏁" },
];

export function PhaseTracker({ phase, currentPlayerLabel }: { phase: GamePhase; currentPlayerLabel: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-1.5 text-xs">
      <span className="mr-1 rounded bg-slate-800 px-2 py-1 font-semibold text-slate-300">Turno de {currentPlayerLabel}</span>
      {PHASES.map((p, i) => (
        <div key={p.key} className="flex items-center gap-2">
          <span
            className={[
              "flex items-center gap-1 rounded-full px-2 py-1 font-medium",
              p.key === phase ? "animate-phase-pulse bg-amber-500 text-black" : "bg-slate-800 text-slate-400",
            ].join(" ")}
          >
            <span>{p.icon}</span>
            {p.label}
          </span>
          {i < PHASES.length - 1 && <span className="text-slate-600">→</span>}
        </div>
      ))}
    </div>
  );
}
