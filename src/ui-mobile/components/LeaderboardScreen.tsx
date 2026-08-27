import { getMatchStats, getProfile } from "../storage/localProfile";

interface Row {
  nickname: string;
  avatar: string;
  wins: number;
  isYou?: boolean;
}

// Filas ficticias de relleno — claramente marcadas como demo en la propia pantalla (no hay
// backend ni multijugador real: el juego es 100% local, ver plan de implementación).
const DEMO_ROWS: Row[] = [
  { nickname: "SombraVeloz", avatar: "🦊", wins: 22 },
  { nickname: "GuardianaLuz", avatar: "🦉", wins: 18 },
  { nickname: "RagnarLobo", avatar: "🐺", wins: 15 },
  { nickname: "Titania", avatar: "🐉", wins: 11 },
  { nickname: "ChivoMaster", avatar: "🐐", wins: 8 },
  { nickname: "Tortu_Pro", avatar: "🐢", wins: 5 },
  { nickname: "NovatoFeroz", avatar: "⚔️", wins: 2 },
];

export function LeaderboardScreen({ onBack }: { onBack: () => void }) {
  const profile = getProfile();
  const stats = getMatchStats();
  const rows: Row[] = [...DEMO_ROWS, { nickname: profile.nickname, avatar: profile.avatar, wins: stats.wins, isYou: true }].sort(
    (a, b) => b.wins - a.wins,
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-2">
        <button type="button" onClick={onBack} className="rounded bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 active:bg-slate-700">
          ← Volver
        </button>
        <p className="text-sm font-bold text-slate-200">Leaderboard</p>
        <span className="w-14" />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        <p className="mb-3 rounded-lg border border-amber-800 bg-amber-950 px-3 py-2 text-[11px] leading-relaxed text-amber-200">
          ⚠️ Marcador local de ejemplo: el juego no tiene servidor ni multijugador real. Solo tu fila (marcada "Tú") refleja tus partidas de verdad — el resto son
          cuentas ficticias para que la tabla no se vea vacía.
        </p>

        <div className="overflow-hidden rounded-lg border border-slate-800">
          {rows.map((row, i) => (
            <div
              key={`${row.nickname}-${i}`}
              className={`flex items-center gap-3 border-b border-slate-800 px-3 py-2 last:border-b-0 ${row.isYou ? "bg-amber-500/10" : ""}`}
            >
              <span className="w-5 text-right text-xs font-bold text-slate-500">{i + 1}</span>
              <span className="text-xl">{row.avatar}</span>
              <span className={`flex-1 text-sm ${row.isYou ? "font-bold text-amber-300" : "text-slate-200"}`}>
                {row.nickname}
                {row.isYou && <span className="ml-1 text-[10px] font-normal text-amber-500">(Tú)</span>}
              </span>
              <span className="text-sm font-bold text-slate-100">{row.wins}</span>
              <span className="text-[10px] text-slate-500">victorias</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
