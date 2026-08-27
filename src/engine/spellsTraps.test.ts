import { describe, expect, it } from "vitest";
import { gameReducer } from "./reducer";
import { card, testState } from "./testUtils";

describe("Magias", () => {
  it("Fuerza Suprema da +5 ATK a un monstruo propio y consume la Magia del turno", () => {
    const target = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const spell = card("spell-fuerza-suprema");
    const state = testState({ phase: "spell", player: { hand: [spell], board: { monsterSlots: [target, null, null] } } });

    const next = gameReducer(state, { type: "PLAY_SPELL", handInstanceId: spell.instanceId, targets: [target.instanceId] });

    expect(next.players.player.board.monsterSlots[0]?.currentAttack).toBe(7); // 2 + 5
    expect(next.players.player.hand).toHaveLength(0);
    expect(next.players.player.graveyard.map((c) => c.instanceId)).toContain(spell.instanceId);
    expect(next.players.player.spellPlayedThisTurn).toBe(true);
  });

  it("Impulso de Guerra da +3 ATK", () => {
    const target = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const spell = card("spell-impulso-guerra");
    const state = testState({ phase: "spell", player: { hand: [spell], board: { monsterSlots: [target, null, null] } } });

    const next = gameReducer(state, { type: "PLAY_SPELL", handInstanceId: spell.instanceId, targets: [target.instanceId] });

    expect(next.players.player.board.monsterSlots[0]?.currentAttack).toBe(5); // 2 + 3
  });

  it("rechaza jugar una segunda Magia en el mismo turno", () => {
    const spell = card("spell-estudio-arcano");
    const state = testState({ phase: "spell", player: { hand: [spell], spellPlayedThisTurn: true } });

    const next = gameReducer(state, { type: "PLAY_SPELL", handInstanceId: spell.instanceId, targets: [] });

    expect(next.log.at(-1)?.message).toContain("spell_already_played");
  });

  it("Golpe Certero destruye un monstruo rival débil pero rechaza uno con más de 4 ATK", () => {
    const weak = card("mon-mago-aprendiz", { summonedTurn: 1 }); // ATK 2
    const spellA = card("spell-golpe-certero");
    const stateA = testState({ phase: "spell", player: { hand: [spellA] }, opponent: { board: { monsterSlots: [weak, null, null] } } });
    const nextA = gameReducer(stateA, { type: "PLAY_SPELL", handInstanceId: spellA.instanceId, targets: [weak.instanceId] });
    expect(nextA.players.opponent.board.monsterSlots[0]).toBeNull();

    const strong = card("mon-dragon-rojo", { summonedTurn: 1 }); // ATK 8
    const spellB = card("spell-golpe-certero");
    const stateB = testState({ phase: "spell", player: { hand: [spellB] }, opponent: { board: { monsterSlots: [strong, null, null] } } });
    const nextB = gameReducer(stateB, { type: "PLAY_SPELL", handInstanceId: spellB.instanceId, targets: [strong.instanceId] });
    expect(nextB.players.opponent.board.monsterSlots[0]?.instanceId).toBe(strong.instanceId);
    expect(nextB.log.at(-1)?.message).toContain("no_valid_targets");
  });

  it("Resurrección Menor revive un monstruo de Nivel <= 2 pero rechaza uno de Nivel 3", () => {
    const lvl2 = card("mon-bestia-guerra");
    const spellA = card("spell-resurreccion-menor");
    const stateA = testState({ phase: "spell", player: { hand: [spellA], graveyard: [lvl2] } });
    const nextA = gameReducer(stateA, { type: "PLAY_SPELL", handInstanceId: spellA.instanceId, targets: [lvl2.instanceId] });
    expect(nextA.players.player.board.monsterSlots.some((s) => s?.instanceId === lvl2.instanceId)).toBe(true);
    expect(nextA.players.player.graveyard.map((c) => c.instanceId)).not.toContain(lvl2.instanceId);

    const lvl3 = card("mon-dragon-rojo");
    const spellB = card("spell-resurreccion-menor");
    const stateB = testState({ phase: "spell", player: { hand: [spellB], graveyard: [lvl3] } });
    const nextB = gameReducer(stateB, { type: "PLAY_SPELL", handInstanceId: spellB.instanceId, targets: [lvl3.instanceId] });
    expect(nextB.players.player.graveyard.map((c) => c.instanceId)).toContain(lvl3.instanceId);
    expect(nextB.log.at(-1)?.message).toContain("no_valid_targets");
  });

  it("Llamado de los Guardianes invoca un Guardián al campo y se rechaza si no hay ninguno disponible", () => {
    const guardian = card("guardian-chivo");
    const spellA = card("spell-llamado-guardianes");
    const stateA = testState({ phase: "spell", player: { hand: [spellA], guardianDeck: [guardian] } });
    const nextA = gameReducer(stateA, { type: "PLAY_SPELL", handInstanceId: spellA.instanceId, targets: [] });
    expect(nextA.players.player.board.monsterSlots.some((s) => s?.instanceId === guardian.instanceId)).toBe(true);
    expect(nextA.players.player.guardianDeck).toHaveLength(0);

    const spellB = card("spell-llamado-guardianes");
    const stateB = testState({ phase: "spell", player: { hand: [spellB], guardianDeck: [] } });
    const nextB = gameReducer(stateB, { type: "PLAY_SPELL", handInstanceId: spellB.instanceId, targets: [] });
    expect(nextB.players.player.hand).toHaveLength(1);
    expect(nextB.log.at(-1)?.message).toContain("condition_not_met");
  });

  it("Reencuentro con el Rebaño recupera un Guardián del Cementerio, tope 4", () => {
    const deadGuardian = card("guardian-gato");
    const spellA = card("spell-reencuentro-rebano");
    const stateA = testState({
      phase: "spell",
      player: { hand: [spellA], graveyard: [deadGuardian], guardianDeck: [card("guardian-chivo")] },
    });
    const nextA = gameReducer(stateA, { type: "PLAY_SPELL", handInstanceId: spellA.instanceId, targets: [deadGuardian.instanceId] });
    expect(nextA.players.player.guardianDeck).toHaveLength(2);
    expect(nextA.players.player.guardianDeck.map((c) => c.instanceId)).toContain(deadGuardian.instanceId);

    const deadGuardian2 = card("guardian-gato");
    const spellB = card("spell-reencuentro-rebano");
    const fourGuardians = [card("guardian-chivo"), card("guardian-rana"), card("guardian-cachorro"), card("guardian-chivo")];
    const stateB = testState({ phase: "spell", player: { hand: [spellB], graveyard: [deadGuardian2], guardianDeck: fourGuardians } });
    const nextB = gameReducer(stateB, { type: "PLAY_SPELL", handInstanceId: spellB.instanceId, targets: [deadGuardian2.instanceId] });
    expect(nextB.players.player.guardianDeck).toHaveLength(4);
    expect(nextB.log.at(-1)?.message).toContain("condition_not_met");
  });

  it("Estudio Arcano roba 2 cartas", () => {
    const spell = card("spell-estudio-arcano");
    const state = testState({
      phase: "spell",
      player: { hand: [spell], deck: [card("mon-lobo-salvaje"), card("mon-lobo-salvaje")] },
    });

    const next = gameReducer(state, { type: "PLAY_SPELL", handInstanceId: spell.instanceId, targets: [] });

    expect(next.players.player.hand).toHaveLength(2);
    expect(next.players.player.deck).toHaveLength(0);
  });
});

describe("Ventana de respuesta y Trampas", () => {
  it("no abre ventana de respuesta cuando el rival no tiene ninguna Trampa válida", () => {
    const target = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const spell = card("spell-fuerza-suprema");
    const state = testState({ phase: "spell", player: { hand: [spell], board: { monsterSlots: [target, null, null] } } });

    const next = gameReducer(state, { type: "PLAY_SPELL", handInstanceId: spell.instanceId, targets: [target.instanceId] });

    expect(next.pendingAction).toBeNull();
    expect(next.players.player.board.monsterSlots[0]?.currentAttack).toBe(7);
  });

  it("Muro Improvisado destruye al atacante en respuesta y el ataque no se resuelve", () => {
    const attacker = card("mon-dragon-rojo", { summonedTurn: 1 });
    const trap = card("trap-muro-improvisado");
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { hand: [trap] },
    });

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });
    expect(state.pendingAction).not.toBeNull();
    expect(state.pendingAction?.status).toBe("awaiting_response");

    state = gameReducer(state, { type: "ACTIVATE_TRAP", handInstanceId: trap.instanceId, targets: [attacker.instanceId] });

    expect(state.pendingAction).toBeNull();
    expect(state.players.player.board.monsterSlots[0]).toBeNull();
    expect(state.players.player.graveyard.map((c) => c.instanceId)).toContain(attacker.instanceId);
    expect(state.players.opponent.graveyard.map((c) => c.instanceId)).toContain(trap.instanceId);
    expect(state.players.opponent.trapActivatedThisTurn).toBe(true);
    expect(state.winner).toBeNull(); // el ataque directo nunca llegó a resolverse
  });

  it("el defensor puede pasar y el ataque se resuelve normalmente", () => {
    const attacker = card("mon-dragon-rojo", { summonedTurn: 1 });
    const trap = card("trap-muro-improvisado");
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { hand: [trap], guardianDeck: [card("guardian-chivo")] },
    });

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });
    state = gameReducer(state, { type: "PASS_RESPONSE" });

    expect(state.pendingAction).toBeNull();
    expect(state.players.opponent.guardianDeck).toHaveLength(0);
    expect(state.players.opponent.hand).toHaveLength(1); // la trampa no se usó
  });

  it("Contragolpe sube el ATK del defensor antes de que se resuelva el combate", () => {
    const attacker = card("mon-lobo-salvaje", { summonedTurn: 1 }); // ATK 3
    const defender = card("mon-mago-aprendiz", { summonedTurn: 1 }); // ATK 2
    const trap = card("trap-contragolpe");
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { board: { monsterSlots: [defender, null, null] }, hand: [trap] },
    });

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: defender.instanceId });
    state = gameReducer(state, { type: "ACTIVATE_TRAP", handInstanceId: trap.instanceId, targets: [defender.instanceId] });

    // Defensor: 2+4=6 > atacante 3 -> el atacante es destruido, el defensor sobrevive con 6 ATK.
    expect(state.players.player.board.monsterSlots[0]).toBeNull();
    expect(state.players.opponent.board.monsterSlots[0]?.instanceId).toBe(defender.instanceId);
    expect(state.players.opponent.board.monsterSlots[0]?.currentAttack).toBe(6);
  });

  it("Intervención cancela el efecto de una Magia, pero la Magia igual va al Cementerio", () => {
    const target = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const spell = card("spell-fuerza-suprema");
    const trap = card("trap-intervencion");
    let state = testState({
      turnNumber: 2,
      phase: "spell",
      currentPlayer: "player",
      player: { hand: [spell], board: { monsterSlots: [target, null, null] } },
      opponent: { hand: [trap] },
    });

    state = gameReducer(state, { type: "PLAY_SPELL", handInstanceId: spell.instanceId, targets: [target.instanceId] });
    expect(state.pendingAction).not.toBeNull();
    expect(state.players.player.graveyard.map((c) => c.instanceId)).toContain(spell.instanceId);

    state = gameReducer(state, { type: "ACTIVATE_TRAP", handInstanceId: trap.instanceId, targets: [] });

    expect(state.pendingAction).toBeNull();
    expect(state.players.player.board.monsterSlots[0]?.currentAttack).toBeUndefined(); // el buff nunca se aplicó
    expect(state.players.opponent.graveyard.map((c) => c.instanceId)).toContain(trap.instanceId);
  });

  it("Vigilancia deja robar 1 carta en respuesta, y el ataque original igual se resuelve", () => {
    const attacker = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const trap = card("trap-vigilancia");
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { hand: [trap], deck: [card("mon-lobo-salvaje")], guardianDeck: [card("guardian-chivo")] },
    });

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });
    state = gameReducer(state, { type: "ACTIVATE_TRAP", handInstanceId: trap.instanceId, targets: [] });

    expect(state.players.opponent.hand).toHaveLength(1); // robó 1 (la trampa ya salió de la mano)
    expect(state.players.opponent.guardianDeck).toHaveLength(0); // el ataque directo igual se resolvió
  });

  it("Refuerzo de Emergencia invoca un Guardián en respuesta y ese Guardián sobrevive al ataque directo en curso", () => {
    const attacker = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const guardian = card("guardian-chivo");
    const trap = card("trap-refuerzo-emergencia");
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: { board: { monsterSlots: [attacker, null, null] } },
      opponent: { hand: [trap], guardianDeck: [guardian] },
    });

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker.instanceId, targetInstanceId: "direct" });
    state = gameReducer(state, { type: "ACTIVATE_TRAP", handInstanceId: trap.instanceId, targets: [] });

    // El único Guardián pasó del Mazo de Guardianes al campo; el ataque directo, al no encontrar
    // ninguno en el Mazo, lo toma del campo (ver rules/battle.ts::destroyOneGuardian).
    expect(state.players.opponent.guardianDeck).toHaveLength(0);
    expect(state.players.opponent.board.monsterSlots.some((s) => s?.instanceId === guardian.instanceId)).toBe(false);
    expect(state.players.opponent.graveyard.map((c) => c.instanceId)).toContain(guardian.instanceId);
    expect(state.winner).toBeNull();
  });

  it("máximo 1 Trampa por turno: tras usar una, no se ofrece otra ventana de respuesta ese turno", () => {
    const attacker1 = card("mon-lobo-salvaje", { summonedTurn: 1 });
    const attacker2 = card("mon-mago-aprendiz", { summonedTurn: 1 });
    const trapA = card("trap-muro-improvisado");
    const trapB = card("trap-muro-improvisado");
    let state = testState({
      turnNumber: 2,
      phase: "battle",
      currentPlayer: "player",
      player: { board: { monsterSlots: [attacker1, attacker2, null] } },
      opponent: { hand: [trapA, trapB], guardianDeck: [card("guardian-chivo"), card("guardian-gato")] },
    });

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker1.instanceId, targetInstanceId: "direct" });
    state = gameReducer(state, { type: "ACTIVATE_TRAP", handInstanceId: trapA.instanceId, targets: [attacker1.instanceId] });
    expect(state.players.opponent.trapActivatedThisTurn).toBe(true);
    expect(state.players.opponent.guardianDeck).toHaveLength(2); // el primer ataque nunca se resolvió

    state = gameReducer(state, { type: "DECLARE_ATTACK", attackerInstanceId: attacker2.instanceId, targetInstanceId: "direct" });
    // Ya no puede responder (1 Trampa por turno) -> la ventana se salta y el ataque se resuelve directo.
    expect(state.pendingAction).toBeNull();
    expect(state.players.opponent.hand).toHaveLength(1); // trapB nunca se usó
    expect(state.players.opponent.guardianDeck).toHaveLength(1); // el segundo ataque sí se resolvió
  });
});
