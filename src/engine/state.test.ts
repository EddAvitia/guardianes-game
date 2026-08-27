import { describe, expect, it } from "vitest";
import { createInitialGameState } from "./state";

describe("createInitialGameState", () => {
  it("sets up both players with correct deck/hand/guardian sizes", () => {
    const state = createInitialGameState("seed-1");

    for (const id of ["player", "opponent"] as const) {
      const p = state.players[id];
      expect(p.hand).toHaveLength(5);
      expect(p.deck).toHaveLength(25); // 30 - 5 robadas
      expect(p.guardianDeck).toHaveLength(4);
      expect(p.graveyard).toHaveLength(0);
      expect(p.board.monsterSlots).toEqual([null, null, null]);
    }
  });

  it("picks a starting player and starts turn 1 in the draw phase", () => {
    const state = createInitialGameState("seed-2");
    expect(["player", "opponent"]).toContain(state.startingPlayer);
    expect(state.currentPlayer).toBe(state.startingPlayer);
    expect(state.turnNumber).toBe(1);
    expect(state.phase).toBe("draw");
    expect(state.winner).toBeNull();
  });

  it("is deterministic given the same seed", () => {
    const a = createInitialGameState("fixed-seed");
    const b = createInitialGameState("fixed-seed");
    expect(a.startingPlayer).toBe(b.startingPlayer);
    expect(a.players.player.hand.map((c) => c.definitionId)).toEqual(
      b.players.player.hand.map((c) => c.definitionId),
    );
  });
});
