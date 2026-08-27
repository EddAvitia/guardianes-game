import { useEffect, useRef } from "react";
import type { LogEntry } from "../../../engine/types";

export function GameLog({ log }: { log: LogEntry[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [log.length]);

  return (
    <div className="flex h-full flex-col gap-1 overflow-y-auto p-2 text-xs">
      {log.length === 0 && <p className="text-slate-500">Sin eventos todavía.</p>}
      {log.map((entry, i) => (
        <p key={i} className={entry.player === "system" ? "text-slate-400" : entry.player === "player" ? "text-sky-300" : "text-red-300"}>
          <span className="mr-1 text-slate-600">T{entry.turn}</span>
          {entry.message}
        </p>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
