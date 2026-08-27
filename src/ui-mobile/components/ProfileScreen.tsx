import { useState } from "react";
import medallionFrame from "../assets/ui/guardianes-asset-medallion_frame.png";
import { AVATAR_OPTIONS, getMatchStats, getProfile, saveProfile } from "../storage/localProfile";

// Marco circular (1100x1100): el anillo tallado deja un hueco central que va de x≈197 a x≈905
// sobre el lienzo (≈64% del diámetro) — el avatar debe caber en ese hueco, no debajo del anillo.
const MEDALLION_SIZE = 110;
const MEDALLION_INNER_FRACTION = (905 - 197) / 1100;
const AVATAR_SIZE = Math.round(MEDALLION_SIZE * MEDALLION_INNER_FRACTION);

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
          <div className="relative flex items-center justify-center" style={{ width: MEDALLION_SIZE, height: MEDALLION_SIZE }}>
            <div
              className="flex items-center justify-center rounded-full bg-slate-900 text-4xl"
              style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
            >
              {profile.avatar}
            </div>
            <img src={medallionFrame} alt="" className="pointer-events-none absolute inset-0 h-full w-full" />
          </div>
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
