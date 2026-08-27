import { useEffect, useRef } from "react";
import type { LogEntry } from "../../../engine/types";
import { useCardTheme } from "../../context/CardThemeContext";

export function GameLog({ log }: { log: LogEntry[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const isWatercolor = useCardTheme() === "watercolor";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [log.length]);

  const emptyTone = isWatercolor ? "text-amber-900/50" : "text-slate-500";
  const turnTone = isWatercolor ? "text-amber-900/40" : "text-slate-600";
  const playerTone = isWatercolor
    ? { system: "text-amber-900/60", player: "text-sky-700", opponent: "text-red-700" }
    : { system: "text-slate-400", player: "text-sky-300", opponent: "text-red-300" };

  return (
    <div className="flex h-full flex-col gap-1 overflow-y-auto p-2 text-xs">
      {log.length === 0 && <p className={emptyTone}>Sin eventos todavía.</p>}
      {log.map((entry, i) => (
        <p key={i} className={playerTone[entry.player]}>
          <span className={`mr-1 ${turnTone}`}>T{entry.turn}</span>
          {entry.message}
        </p>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
