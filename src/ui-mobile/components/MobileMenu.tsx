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
    <div className="fixed inset-0 z-50 flex flex-col bg-amber-50 font-parchment">
      {section === "home" && (
        <>
          <div className="flex items-center justify-between border-b-2 border-amber-800/30 bg-amber-100 px-3 py-2">
            <h2 className="font-display text-sm font-bold tracking-wide text-amber-800">MENÚ</h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-amber-800/30 bg-amber-200/60 px-2 py-1 text-xs font-semibold text-amber-900 active:bg-amber-300/60"
            >
              Cerrar
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3">
            {ITEMS.map((item) => (
              <button
                key={item.section}
                type="button"
                onClick={() => setSection(item.section)}
                className="flex items-center gap-3 rounded-lg border-2 border-amber-800/25 bg-white/50 p-3 text-left active:bg-amber-100"
              >
                <span className="text-2xl">{item.icon}</span>
                <span>
                  <span className="block text-sm font-bold text-amber-950">{item.label}</span>
                  <span className="block text-xs text-amber-900/60">{item.hint}</span>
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
