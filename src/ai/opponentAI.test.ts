import { describe, expect, it } from "vitest";
import { otherPlayer } from "../engine/cardHelpers";
import { gameReducer } from "../engine/reducer";
import { testState } from "../engine/testUtils";
import type { GameState, PlayerId } from "../engine/types";
import { decideAction } from "./opponentAI";

const MAX_STEPS = 4000;

function playFullAiVsAiGame(seed: string): GameState {
  let state = gameReducer(testState(), { type: "START_GAME", seed });

  for (let i = 0; i < MAX_STEPS; i++) {
    if (state.winner) return state;

    const pending = state.pendingAction;
    const actor: PlayerId =
      pending && pending.status === "awaiting_response" && !pending.respondedBy
        ? otherPlayer(pending.controller)
        : state.currentPlayer;

    const action = decideAction(state, actor);
    state = gameReducer(state, action);
  }

  throw new Error(`La partida (seed=${seed}) no terminó en ${MAX_STEPS} pasos — posible loop infinito.`);
}

describe("IA vs IA", () => {
  const seeds = Array.from({ length: 15 }, (_, i) => `ai-vs-ai-${i}`);

  it.each(seeds)("completa una partida completa sin errores (seed=%s)", (seed) => {
    const finalState = playFullAiVsAiGame(seed);

    expect(finalState.winner).not.toBeNull();
    expect(["player", "opponent"]).toContain(finalState.winner);
    expect(["no_guardians", "empty_deck"]).toContain(finalState.winReason);

    // Conservación de cartas: cada mazo principal de 30 cartas debe seguir repartido íntegro
    // entre mazo/mano/campo/cementerio, y cada mazo de guardianes de 4 entre sus 3 posibles ubicaciones.
    for (const playerId of ["player", "opponent"] as const) {
      const p = finalState.players[playerId];
      const isGuardian = (instanceId: string) => instanceId.startsWith("guardian-");
      const boardGuardians = p.board.monsterSlots.filter((s) => s !== null && isGuardian(s.instanceId)).length;
      const boardMonsters = p.board.monsterSlots.filter((s) => s !== null && !isGuardian(s.instanceId)).length;
      const graveyardGuardians = p.graveyard.filter((c) => isGuardian(c.instanceId)).length;
      const graveyardOther = p.graveyard.length - graveyardGuardians;

      const mainDeckTotal = p.deck.length + p.hand.length + graveyardOther + boardMonsters;
      expect(mainDeckTotal).toBe(30);

      const guardianTotal = p.guardianDeck.length + boardGuardians + graveyardGuardians;
      expect(guardianTotal).toBe(4);
    }
  });
});
