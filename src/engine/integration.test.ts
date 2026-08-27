import { describe, expect, it } from "vitest";
import { gameReducer } from "./reducer";
import { card, testState } from "./testUtils";

describe("Partida completa (motor core, sin Magias/Trampas)", () => {
  it("juega varios turnos completos con invocación, combate y ataques directos hasta un ganador", () => {
    const attacker = card("mon-dragon-rojo", { summonedTurn: 1 });
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: {
        board: { monsterSlots: [attacker, null, null] },
        deck: [card("mon-lobo-salvaje"), card("mon-lobo-salvaje")],
      },
      opponent: {
        guardianDeck: [card("guardian-chivo")],
        deck: [card("mon-lobo-salvaje"), card("mon-lobo-salvaje")],
      },
    });

    // Turno 2 (player): ataque directo consume el único Guardián del oponente.
    state = gameReducer(state, {
      type: "DECLARE_ATTACK",
      attackerInstanceId: attacker.instanceId,
      targetInstanceId: "direct",
    });
    expect(state.players.opponent.guardianDeck).toHaveLength(0);
    expect(state.winner).toBeNull();

    // Player termina su turno; el oponente (sin nada que hacer) también termina el suyo.
    state = gameReducer(state, { type: "END_TURN" });
    expect(state.currentPlayer).toBe("opponent");
    expect(state.phase).toBe("summon"); // el robo automático de inicio de turno ya se resolvió

    state = gameReducer(state, { type: "END_TURN" });
    expect(state.currentPlayer).toBe("player");
    expect(state.phase).toBe("summon");

    const freshAttacker = state.players.player.board.monsterSlots[0]!;
    expect(freshAttacker.hasAttackedThisTurn).toBe(false);

    state = gameReducer(state, { type: "ADVANCE_PHASE" }); // summon -> spell
    state = gameReducer(state, { type: "ADVANCE_PHASE" }); // spell -> battle
    expect(state.phase).toBe("battle");

    // Turno 4 (player): segundo ataque directo — el oponente ya no tiene Guardianes disponibles.
    state = gameReducer(state, {
      type: "DECLARE_ATTACK",
      attackerInstanceId: freshAttacker.instanceId,
      targetInstanceId: "direct",
    });

    expect(state.winner).toBe("player");
    expect(state.winReason).toBe("no_guardians");
  });
});
