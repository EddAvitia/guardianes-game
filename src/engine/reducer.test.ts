import { describe, expect, it } from "vitest";
import { gameReducer } from "./reducer";
import { card, testState } from "./testUtils";
import type { GameState } from "./types";

describe("NORMAL_SUMMON", () => {
  it("summons a level 1 monster with 0 sacrifices", () => {
    const lobo = card("mon-lobo-salvaje");
    const state = testState({ player: { hand: [lobo] } });

    const next = gameReducer(state, {
      type: "NORMAL_SUMMON",
      handInstanceId: lobo.instanceId,
      sacrificeInstanceIds: [],
      slotIndex: 0,
    });

    expect(next.players.player.hand).toHaveLength(0);
    expect(next.players.player.board.monsterSlots[0]?.instanceId).toBe(lobo.instanceId);
    expect(next.players.player.board.monsterSlots[0]?.summonedTurn).toBe(state.turnNumber);
    expect(next.players.player.normalSummonUsed).toBe(true);
  });

  it("summons a level 2 monster sacrificing 1 monster already on the field", () => {
    const fodder = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const bestia = card("mon-bestia-guerra");
    const state = testState({
      turnNumber: 2,
      player: { hand: [bestia], board: { monsterSlots: [fodder, null, null] } },
    });

    const next = gameReducer(state, {
      type: "NORMAL_SUMMON",
      handInstanceId: bestia.instanceId,
      sacrificeInstanceIds: [fodder.instanceId],
      slotIndex: 0,
    });

    expect(next.players.player.board.monsterSlots[0]?.instanceId).toBe(bestia.instanceId);
    expect(next.players.player.graveyard.map((c) => c.instanceId)).toContain(fodder.instanceId);
  });

  it("summons a level 3 monster sacrificing 1 monster + 1 guardian on the field", () => {
    const fodder = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const guardian = card("guardian-chivo", { summonedTurn: 1 });
    const dragon = card("mon-dragon-rojo");
    const state = testState({
      turnNumber: 2,
      player: { hand: [dragon], board: { monsterSlots: [fodder, guardian, null] } },
    });

    const next = gameReducer(state, {
      type: "NORMAL_SUMMON",
      handInstanceId: dragon.instanceId,
      sacrificeInstanceIds: [fodder.instanceId, guardian.instanceId],
      slotIndex: 2,
    });

    expect(next.players.player.board.monsterSlots[2]?.instanceId).toBe(dragon.instanceId);
    expect(next.players.player.board.monsterSlots[0]).toBeNull();
    expect(next.players.player.board.monsterSlots[1]).toBeNull();
    expect(next.players.player.graveyard).toHaveLength(2);
  });

  it("rejects an insufficient number of sacrifices and does not mutate the board", () => {
    const dragon = card("mon-dragon-rojo");
    const state = testState({ player: { hand: [dragon] } });

    const next = gameReducer(state, {
      type: "NORMAL_SUMMON",
      handInstanceId: dragon.instanceId,
      sacrificeInstanceIds: [],
      slotIndex: 0,
    });

    expect(next.players.player.hand).toHaveLength(1);
    expect(next.players.player.board.monsterSlots[0]).toBeNull();
    expect(next.log.at(-1)?.message).toContain("insufficient_sacrifices");
  });

  it("rejects sacrificing a monster summoned this same turn", () => {
    const freshFodder = card("mon-mago-aprendiz", { summonedTurn: 2 });
    const bestia = card("mon-bestia-guerra");
    const state = testState({
      turnNumber: 2,
      player: { hand: [bestia], board: { monsterSlots: [freshFodder, null, null] } },
    });

    const next = gameReducer(state, {
      type: "NORMAL_SUMMON",
      handInstanceId: bestia.instanceId,
      sacrificeInstanceIds: [freshFodder.instanceId],
      slotIndex: 0,
    });

    expect(next.players.player.board.monsterSlots[0]?.instanceId).toBe(freshFodder.instanceId);
    expect(next.log.at(-1)?.message).toContain("invalid_sacrifice_source");
  });

  it("rejects a second Normal Summon in the same turn", () => {
    const lobo = card("mon-lobo-salvaje");
    const state = testState({ player: { hand: [lobo], normalSummonUsed: true } });

    const next = gameReducer(state, {
      type: "NORMAL_SUMMON",
      handInstanceId: lobo.instanceId,
      sacrificeInstanceIds: [],
      slotIndex: 0,
    });

    expect(next.log.at(-1)?.message).toContain("normal_summon_already_used");
  });
});

describe("DECLARE_ATTACK — restricciones", () => {
  it("a freshly summoned monster CAN attack the same turn it was summoned (not its controller's first turn)", () => {
    const lobo = card("mon-lobo-salvaje", { summonedTurn: 2 });
    const state = testState({
      turnNumber: 2, // startingPlayer por defecto es "player", así que su primer turno fue el 1: el 2 ya no lo es
      phase: "battle",
      player: { board: { monsterSlots: [lobo, null, null] } },
      opponent: { guardianDeck: [card("guardian-chivo")] },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: lobo.instanceId, targetInstanceId: "direct" });
    expect(next.log.at(-1)?.message).not.toContain("Acción inválida");
    expect(next.players.opponent.guardianDeck).toHaveLength(0);
  });

  it("the starting player cannot attack on turn 1 (their own first turn)", () => {
    const lobo = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const state = testState({
      turnNumber: 1,
      phase: "battle",
      startingPlayer: "player",
      player: { board: { monsterSlots: [lobo, null, null] } },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: lobo.instanceId, targetInstanceId: "direct" });
    expect(next.log.at(-1)?.message).toContain("own_first_turn");
  });

  it("the non-starting player cannot attack on turn 2 (their own first turn)", () => {
    const lobo = card("mon-lobo-salvaje", { summonedTurn: 2 });
    const state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      startingPlayer: "opponent",
      player: { board: { monsterSlots: [lobo, null, null] } },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: lobo.instanceId, targetInstanceId: "direct" });
    expect(next.log.at(-1)?.message).toContain("own_first_turn");
  });

  it("the starting player CAN attack on turn 3 (their second turn)", () => {
    const lobo = card("mon-lobo-salvaje", { summonedTurn: 3 });
    const state = testState({
      turnNumber: 3,
      phase: "battle",
      currentPlayer: "player",
      startingPlayer: "player",
      player: { board: { monsterSlots: [lobo, null, null] } },
      opponent: { guardianDeck: [card("guardian-chivo")] },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: lobo.instanceId, targetInstanceId: "direct" });
    expect(next.log.at(-1)?.message).not.toContain("Acción inválida");
    expect(next.players.opponent.guardianDeck).toHaveLength(0);
  });

  it("blocks a direct attack when the opponent has monsters", () => {
    const attacker = card("mon-bestia-guerra", { summonedTurn: 1 });
    const oppMonster = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const state = testState({
      turnNumber: 2,
      phase: "battle",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { board: { monsterSlots: [oppMonster, null, null] } },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });
    expect(next.log.at(-1)?.message).toContain("direct_attack_blocked_by_monsters");
  });
});

describe("Combate entre monstruos", () => {
  function attackState(attackerAtkCard: string, defenderCard: string): GameState {
    const attacker = card(attackerAtkCard, { summonedTurn: 1 });
    const defender = card(defenderCard, { summonedTurn: 1 });
    return testState({
      turnNumber: 2,
      phase: "battle",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { board: { monsterSlots: [defender, null, null] } },
    });
  }

  it("higher ATK destroys the defender", () => {
    const state = attackState("mon-dragon-rojo", "mon-mago-aprendiz"); // 8 vs 2
    const attackerId = state.players.player.board.monsterSlots[0]!.instanceId;
    const defenderId = state.players.opponent.board.monsterSlots[0]!.instanceId;

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attackerId, targetInstanceId: defenderId });

    expect(next.players.opponent.board.monsterSlots[0]).toBeNull();
    expect(next.players.opponent.graveyard.map((c) => c.instanceId)).toContain(defenderId);
    expect(next.players.player.board.monsterSlots[0]?.instanceId).toBe(attackerId);
    expect(next.players.player.board.monsterSlots[0]?.hasAttackedThisTurn).toBe(true);
  });

  it("lower ATK destroys the attacker instead", () => {
    const state = attackState("mon-mago-aprendiz", "mon-dragon-rojo"); // 2 vs 8
    const attackerId = state.players.player.board.monsterSlots[0]!.instanceId;
    const defenderId = state.players.opponent.board.monsterSlots[0]!.instanceId;

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attackerId, targetInstanceId: defenderId });

    expect(next.players.player.board.monsterSlots[0]).toBeNull();
    expect(next.players.player.graveyard.map((c) => c.instanceId)).toContain(attackerId);
    expect(next.players.opponent.board.monsterSlots[0]?.instanceId).toBe(defenderId);
  });

  it("equal ATK destroys both", () => {
    const state = attackState("mon-lobo-salvaje", "mon-arquero-veloz"); // 3 vs 3
    const attackerId = state.players.player.board.monsterSlots[0]!.instanceId;
    const defenderId = state.players.opponent.board.monsterSlots[0]!.instanceId;

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attackerId, targetInstanceId: defenderId });

    expect(next.players.player.board.monsterSlots[0]).toBeNull();
    expect(next.players.opponent.board.monsterSlots[0]).toBeNull();
    expect(next.players.player.graveyard.map((c) => c.instanceId)).toContain(attackerId);
    expect(next.players.opponent.graveyard.map((c) => c.instanceId)).toContain(defenderId);
  });
});

describe("Ataque directo y condiciones de victoria", () => {
  it("destroys 1 guardian from the guardian deck on a direct attack", () => {
    const attacker = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const g1 = card("guardian-chivo");
    const g2 = card("guardian-gato");
    const state = testState({
      turnNumber: 2,
      phase: "battle",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { guardianDeck: [g1, g2] },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });

    expect(next.players.opponent.guardianDeck).toHaveLength(1);
    expect(next.players.opponent.graveyard).toHaveLength(1);
    expect(next.winner).toBeNull();
  });

  it("a direct attack against an opponent with 0 guardians ends the game", () => {
    const attacker = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const state = testState({
      turnNumber: 2,
      phase: "battle",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { guardianDeck: [] },
    });

    const next = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });

    expect(next.winner).toBe("player");
    expect(next.winReason).toBe("no_guardians");
  });

  it("drawing from an empty deck loses the game immediately", () => {
    const attacker = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const state = testState({
      turnNumber: 5,
      phase: "battle",
      currentPlayer: "opponent",
      player: { deck: [] },
      opponent: { board: { monsterSlots: [attacker, null, null] } },
    });

    // El oponente termina su turno; le toca a "player", que debe robar con el mazo vacío.
    const next = gameReducer(state, { type: "END_TURN" });

    expect(next.currentPlayer).toBe("player");
    expect(next.winner).toBe("opponent");
    expect(next.winReason).toBe("empty_deck");
  });
});

describe("Límite de mano (7 cartas)", () => {
  it("requires a discard before drawing when the turn starts with 7+ cards", () => {
    const hand = Array.from({ length: 7 }, () => card("mon-mago-aprendiz"));
    const state = testState({
      turnNumber: 5,
      phase: "battle",
      currentPlayer: "opponent",
      player: { hand, deck: [card("mon-lobo-salvaje")] },
    });

    const afterEndTurn = gameReducer(state, { type: "END_TURN" });
    expect(afterEndTurn.currentPlayer).toBe("player");
    expect(afterEndTurn.mustDiscardToLimit).toBe(true);
    expect(afterEndTurn.phase).toBe("draw");
    expect(afterEndTurn.players.player.hand).toHaveLength(7);

    const discardId = afterEndTurn.players.player.hand[0].instanceId;
    const afterDiscard = gameReducer(afterEndTurn, { type: "DISCARD_TO_LIMIT", instanceId: discardId });
    expect(afterDiscard.mustDiscardToLimit).toBe(false);
    expect(afterDiscard.phase).toBe("summon");
    expect(afterDiscard.players.player.hand).toHaveLength(7); // descartó 1 (6) y robó 1 (7)
  });
});

describe("Flujo de fases", () => {
  it("ADVANCE_PHASE avanza summon -> spell -> battle -> nuevo turno (draw)", () => {
    let state = testState({ phase: "summon" });
    state = gameReducer(state, { type: "ADVANCE_PHASE" });
    expect(state.phase).toBe("spell");
    state = gameReducer(state, { type: "ADVANCE_PHASE" });
    expect(state.phase).toBe("battle");
    state = gameReducer(state, { type: "ADVANCE_PHASE" });
    expect(state.currentPlayer).toBe("opponent");
    expect(state.turnNumber).toBe(3);
  });

  it("END_TURN termina el turno directamente desde la fase de invocación", () => {
    const state = testState({ phase: "summon", turnNumber: 5, currentPlayer: "player" });
    const next = gameReducer(state, { type: "END_TURN" });
    expect(next.currentPlayer).toBe("opponent");
    expect(next.turnNumber).toBe(6);
  });
});
