import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode } from "react";
import { decideAction } from "../../ai/opponentAI";
import { gameReducer } from "../../engine/reducer";
import { createNewGame } from "../../engine/state";
import type { GameAction, GameState, PlayerId } from "../../engine/types";

export const AI_PLAYER: PlayerId = "opponent";
export const HUMAN_PLAYER: PlayerId = "player";
const AI_STEP_DELAY_MS = 600;
/** Corta-circuito de seguridad: si la IA no logra progresar en este número de pasos, se detiene. */
const AI_SAFETY_MAX_STEPS = 300;

interface GameContextValue {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function isAiTurnToAct(state: GameState): boolean {
  if (state.winner) return false;
  const pending = state.pendingAction;
  if (pending && pending.status === "awaiting_response" && !pending.respondedBy) {
    return pending.controller !== AI_PLAYER;
  }
  return state.currentPlayer === AI_PLAYER;
}

interface GameProviderProps {
  children: ReactNode;
  /** Los 4 Guardianes elegidos por el jugador humano en GuardianSelectScreen. */
  playerGuardianIds: string[];
  /** Mazo Principal custom del jugador (ver DeckBuilderScreen, mobile). Sin esto (caso
   * desktop), comportamiento sin cambios: `buildStandardDeck()`. */
  playerDeckIds?: string[];
}

export function GameProvider({ children, playerGuardianIds, playerDeckIds }: GameProviderProps) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createNewGame(undefined, playerGuardianIds, playerDeckIds));
  const stepsRef = useRef(0);
  const lastTurnRef = useRef(state.turnNumber);

  useEffect(() => {
    if (state.turnNumber !== lastTurnRef.current) {
      lastTurnRef.current = state.turnNumber;
      stepsRef.current = 0;
    }

    if (!isAiTurnToAct(state)) return;
    if (stepsRef.current >= AI_SAFETY_MAX_STEPS) return;
    stepsRef.current += 1;

    const timer = setTimeout(() => {
      dispatch(decideAction(state, AI_PLAYER));
    }, AI_STEP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame debe usarse dentro de <GameProvider>.");
  return ctx;
}
