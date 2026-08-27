import type { GameAction, GameState, PlayerId } from "../engine/types";
import { decideBattle, decideDiscard, decideResponse, decideSpell, decideSummon } from "./heuristics";

/**
 * Decide la siguiente acción de `playerId`. Se apoya únicamente en `engine/selectors.ts`
 * (lectura pura); nunca muta el estado. El motor valida y resuelve lo que esta función decida,
 * exactamente igual que con las acciones del jugador humano.
 */
export function decideAction(state: GameState, playerId: PlayerId): GameAction {
  const pending = state.pendingAction;
  if (pending && pending.status === "awaiting_response" && pending.controller !== playerId && !pending.respondedBy) {
    return decideResponse(state, playerId);
  }

  if (state.currentPlayer !== playerId) {
    // No es su turno y no hay nada pendiente que responder: no hay ninguna acción válida.
    return { type: "PASS_RESPONSE" };
  }

  if (state.mustDiscardToLimit) {
    return decideDiscard(state, playerId);
  }

  switch (state.phase) {
    case "summon":
      return decideSummon(state, playerId);
    case "spell":
      return decideSpell(state, playerId);
    case "battle":
      return decideBattle(state, playerId);
    default:
      return { type: "ADVANCE_PHASE" };
  }
}
