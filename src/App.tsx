import { useState } from "react";
import { GameBoard } from "./ui/components/GameBoard";
import { GuardianSelectScreen } from "./ui/components/GuardianSelectScreen";
import { GameProvider } from "./ui/context/GameContext";

function App() {
  const [playerGuardianIds, setPlayerGuardianIds] = useState<string[] | null>(null);
  const [gameKey, setGameKey] = useState(0);

  if (!playerGuardianIds) {
    return <GuardianSelectScreen onConfirm={setPlayerGuardianIds} />;
  }

  return (
    <GameProvider key={gameKey} playerGuardianIds={playerGuardianIds}>
      <GameBoard
        onRequestNewGame={() => {
          setPlayerGuardianIds(null);
          setGameKey((k) => k + 1);
        }}
      />
    </GameProvider>
  );
}

export default App;
