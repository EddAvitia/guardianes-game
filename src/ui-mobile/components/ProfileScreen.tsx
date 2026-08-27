import { useState } from "react";
import { AVATAR_OPTIONS, getMatchStats, getProfile, saveProfile } from "../storage/localProfile";

/** Perfil local (sin cuenta ni backend): apodo + avatar-emoji, y estadísticas agregadas del
 * historial de partidas guardado en este dispositivo. */
export function ProfileScreen({ onBack }: { onBack: () => void }) {
  const [profile, setProfile] = useState(getProfile);
  const [savedFlash, setSavedFlash] = useState(false);
  const stats = getMatchStats();
  const winRate = stats.total > 0 ? Math.round((stats.wins / stats.total) * 100) : null;

  function save() {
    saveProfile(profile);
    setSavedFlash(true);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-2">
        <button type="button" onClick={onBack} className="rounded bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 active:bg-slate-700">
          ← Volver
        </button>
        <p className="text-sm font-bold text-slate-200">Perfil</p>
        <span className="w-14" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400 bg-slate-900 text-4xl">{profile.avatar}</div>
          <input
            value={profile.nickname}
            onChange={(e) => {
              setProfile((p) => ({ ...p, nickname: e.target.value.slice(0, 20) }));
              setSavedFlash(false);
            }}
            placeholder="Tu apodo"
            className="w-full max-w-[220px] rounded border border-slate-700 bg-slate-900 px-3 py-2 text-center text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">Elige tu avatar</p>
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {AVATAR_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                setProfile((p) => ({ ...p, avatar: emoji }));
                setSavedFlash(false);
              }}
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-xl ${
                profile.avatar === emoji ? "border-amber-400 bg-amber-500/20" : "border-slate-700 bg-slate-900"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>

        <button type="button" onClick={save} className="mb-6 w-full rounded bg-amber-500 px-3 py-2 text-sm font-bold text-black active:bg-amber-400">
          {savedFlash ? "✅ Guardado" : "Guardar perfil"}
        </button>

        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Tus estadísticas (este dispositivo)</p>
          <div className="flex justify-around text-center">
            <div>
              <p className="text-lg font-black text-slate-100">{stats.total}</p>
              <p className="text-[10px] text-slate-500">Partidas</p>
            </div>
            <div>
              <p className="text-lg font-black text-emerald-400">{stats.wins}</p>
              <p className="text-[10px] text-slate-500">Victorias</p>
            </div>
            <div>
              <p className="text-lg font-black text-red-400">{stats.losses}</p>
              <p className="text-[10px] text-slate-500">Derrotas</p>
            </div>
            <div>
              <p className="text-lg font-black text-amber-400">{winRate === null ? "—" : `${winRate}%`}</p>
              <p className="text-[10px] text-slate-500">Efectividad</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
