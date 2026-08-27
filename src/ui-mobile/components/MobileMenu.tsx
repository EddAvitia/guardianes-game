import { useState } from "react";
import { DeckBuilderScreen } from "./DeckBuilderScreen";
import { LeaderboardScreen } from "./LeaderboardScreen";
import { ProfileScreen } from "./ProfileScreen";

type Section = "home" | "deck" | "profile" | "leaderboard";

const ITEMS: { section: Section; icon: string; label: string; hint: string }[] = [
  { section: "deck", icon: "🃏", label: "Mi Mazo", hint: "Elige tus 30 cartas de un pool de 100" },
  { section: "profile", icon: "👤", label: "Perfil", hint: "Apodo, avatar y tus estadísticas" },
  { section: "leaderboard", icon: "🏆", label: "Leaderboard", hint: "Marcador local (no hay multijugador real)" },
];

/** Menú de hamburguesa: overlay de pantalla completa con 3 secciones. Cambiar el mazo aplica a
 * la próxima partida (el motor no soporta cambiarlo a mitad de juego). */
export function MobileMenu({ onClose }: { onClose: () => void }) {
  const [section, setSection] = useState<Section>("home");

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950">
      {section === "home" && (
        <>
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
            <h2 className="text-sm font-black tracking-wide text-amber-400">MENÚ</h2>
            <button type="button" onClick={onClose} className="rounded bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 active:bg-slate-700">
              Cerrar
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3">
            {ITEMS.map((item) => (
              <button
                key={item.section}
                type="button"
                onClick={() => setSection(item.section)}
                className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 p-3 text-left active:bg-slate-800"
              >
                <span className="text-2xl">{item.icon}</span>
                <span>
                  <span className="block text-sm font-bold text-slate-100">{item.label}</span>
                  <span className="block text-xs text-slate-500">{item.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {section === "deck" && <DeckBuilderScreen onBack={() => setSection("home")} />}
      {section === "profile" && <ProfileScreen onBack={() => setSection("home")} />}
      {section === "leaderboard" && <LeaderboardScreen onBack={() => setSection("home")} />}
    </div>
  );
}
