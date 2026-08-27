import { useState } from "react";
import { recommendedRandomDeckIds } from "../data/deck";
import { GuardianSelectScreen } from "../ui/components/GuardianSelectScreen";
import { CardThemeProvider } from "../ui/context/CardThemeContext";
import { GameProvider } from "../ui/context/GameContext";
import { MobileGameBoard } from "./MobileGameBoard";
import { getDeckIds, saveDeckIds } from "./storage/localProfile";

/** Resuelve el mazo del jugador para la próxima partida: el que haya guardado en el
 * DeckBuilderScreen, o uno recomendado-al-azar (guardado de una vez) si es la primera vez. */
function resolvePlayerDeckIds(): string[] {
  const saved = getDeckIds();
  if (saved && saved.length === 30) return saved;
  const generated = recommendedRandomDeckIds();
  saveDeckIds(generated);
  return generated;
}

/** Punto de entrada mobile — reutiliza GuardianSelectScreen y GameProvider tal cual (sin
 * cambios de motor ni de flujo), solo cambia el tablero por MobileGameBoard. */
export function MobileApp() {
  const [playerGuardianIds, setPlayerGuardianIds] = useState<string[] | null>(null);
  const [gameKey, setGameKey] = useState(0);

  return (
    <CardThemeProvider theme="watercolor">
      {!playerGuardianIds ? (
        <GuardianSelectScreen onConfirm={setPlayerGuardianIds} />
      ) : (
        <GameProvider key={gameKey} playerGuardianIds={playerGuardianIds} playerDeckIds={resolvePlayerDeckIds()}>
          <MobileGameBoard
            onRequestNewGame={() => {
              setPlayerGuardianIds(null);
              setGameKey((k) => k + 1);
            }}
          />
        </GameProvider>
      )}
    </CardThemeProvider>
  );
}
